/* More families for Programming and Data Structures, Operating Systems and
   Algorithms: sub-forms that the first files do not have. Programs carry `run`
   (compiled and compared); synchronisation questions are explored state by
   state; the other calculated families have an independent `chk`. */
import { F, pool, k, code, tbl, range, sum, C, fx, lg, mb, graphFig, circlePts, gridPts } from '../lib.mjs'

const indent = (b, n = 4) => b.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n')
const prog = (pre, body, inc = '') => `#include <stdio.h>\n${inc}${pre ? `${pre}\n` : ''}int main() {\n${indent(body)}\n    return 0;\n}`
const ASK = 'The output of the program is ______.'
/** Tries gen until it gives a question. */
const until = (f, n = 4000) => { for (let i = 0; i < n; i++) { const x = f(); if (x) return x } throw new Error('no variant found') }
const cap = (x) => x[0].toUpperCase() + x.slice(1)
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))
const count = (n, w, many = `${w}s`) => `${n} ${n === 1 ? w : many}`

/* ════════ Programming and Data Structures ════════ */
F({
  id: 'pds-sizeof', s: 'pds', tp: 'c', m: 1, w: 1.4, tpl: 'pds.cmem', tags: ['c-programming', 'arrays', 'strings'], basis: ['cse-2017-1-cs-13', 'cse-2017-2-cs-55', 'cse-2022-cs-11'],
  gen: (r) => until(() => {
    const [w1, w2, w3] = r.sample(['gate', 'heap', 'queue', 'stack', 'tree', 'graph', 'array', 'node', 'pointer', 'loop', 'hash', 'string'], 3)
    const N = r.int(9, 20)
    const M = r.int(5, 12)
    const [P, Q] = [r.int(2, 5), r.int(3, 7)]
    const x = r.int(2, 9)
    const D = {
      s: `char s[] = "${w1}";`, b: `char b[${N}] = "${w2}";`, p: `char *p = "${w3}";`, a: `int a[${M}];`, m: `int m[${P}][${Q}];`, x: `int x = ${x};`,
    }
    const E = [
      ['s', 'sizeof(s)', w1.length + 1, `s has one element for each letter and one for the null character`],
      ['s', 'strlen(s)', w1.length, 'strlen does not count the null character'],
      ['b', 'sizeof(b)', N, `the declared size counts, not the length of the string`],
      ['b', 'strlen(b)', w2.length, 'strlen stops at the first null character'],
      ['p', 'sizeof(p)', 8, 'p is a pointer, whatever it points to'],
      ['p', 'sizeof(*p)', 1, '*p is a single char'],
      ['a', 'sizeof(a) / sizeof(a[0])', M, 'bytes of the array divided by bytes of one element give the number of elements'],
      ['a', 'sizeof(a + 1)', 8, 'in a + 1 the array is converted to a pointer'],
      ['a', 'sizeof(*a)', 4, '*a is the first element, an int'],
      ['m', 'sizeof(m[0])', 4 * Q, `m[0] is a whole row of ${Q} integers`],
      ['m', 'sizeof(m) / sizeof(m[0])', P, 'this is the number of rows'],
      ['m', 'sizeof(&m[0])', 8, '&m[0] is a pointer to a row'],
      ['m', 'sizeof(m[0][0])', 4, 'm[0][0] is one int'],
      ['x', 'sizeof(x++) + x', 4 + x, `the operand of sizeof is not evaluated, so x stays ${x}, and the sum is 4 + ${x}`],
      ['g', `g(a)`, 8, 'an array parameter is really a pointer'],
    ]
    const T = r.sample(E, 3)
    if (new Set(T.map((e) => e[0])).size < 3 || T.filter((e) => e[2] === 8).length > 1) return null
    const g = T.some((e) => e[0] === 'g')
    const ds = Object.keys(D).filter((d) => T.some((e) => e[0] === d) || (g && d === 'a')).map((d) => D[d])
    const src = prog(g ? `int g(int v[${M}]) {\n    return sizeof(v);\n}` : '', `${ds.join('\n')}\nint t = ${T.map((e) => e[1]).join('\n      + ')};\nprintf("%d", t);`, '#include <string.h>\n')
    const v = sum(T.map((e) => e[2]))
    return {
      t: `Consider the following C program. A char takes 1 byte, an int takes 4 bytes and every pointer takes 8 bytes.\n\n${code(src)}\n\n${ASK}`,
      nat: v, run: { src, out: String(v) },
      ap: 'For each term ask what the operand is: a whole array, a pointer or one element. An array keeps its full size only when it is directly the operand of sizeof.',
      con: ['sizeof', 'Array to pointer conversion'],
      st: [['Value of each term', T.map((e) => `- ${k(e[1])} $= ${e[2]}$: ${e[3]}.`).join('\n')], ['Add', `$${T.map((e) => e[2]).join(' + ')} = ${v}$`]],
      pit: ['sizeof of a character array counts the null character; strlen does not.'],
    }
  }),
})

F({
  id: 'pds-shortcircuit', s: 'pds', tp: 'c', m: 1, w: 1.4, tpl: 'pds.cloop', tags: ['c-programming', 'operator-precedence'], basis: ['cse-2024-2-cs-3', 'cse-2024-1-cs-8', 'cse-2017-2-cs-55'],
  gen: (r) => until(() => {
    const V0 = { a: r.int(-1, 3), b: r.int(-1, 3), c: r.int(-1, 3) }
    const mk = (n) => {
      const f = r.pick(['x++', '++x', 'x--', '--x', 'x++ > K', '--x > K'])
      const K = r.int(0, 2)
      return { n, txt: f.replace('x', n).replace('K', K), ev: (S, flip) => { const inc = f.includes('++') ? 1 : -1; const pre = /^(\+\+|--)/.test(f) !== !!flip; const old = S[n]; S[n] += inc; const v = pre ? S[n] : old; return f.includes('>') ? (v > K ? 1 : 0) : v } }
    }
    const [A, B, D] = r.shuffle(['a', 'b', 'c']).map(mk)
    const form = r.pick(['A && B || C', 'A || B && C', 'A && (B || C)', '(A || B) && C'])
    const log = []
    const run = (mode) => {
      const S = { ...V0 }
      const e = (o) => { const v = o.ev(S, mode === 'flip'); if (!mode) log.push([o.txt, v, v ? 'true' : 'false']); return v }
      const full = mode === 'full'
      const and = (x, y) => { const p = x(); if (!p && !full) return 0; const q = y(); return p && q ? 1 : 0 }
      const or = (x, y) => { const p = x(); if (p && !full) return 1; const q = y(); return p || q ? 1 : 0 }
      const f = mode === 'group' ? { 'A && B || C': 'A && (B || C)', 'A || B && C': '(A || B) && C', 'A && (B || C)': 'A && B || C', '(A || B) && C': 'A || B && C' }[form] : form
      const [a, b, c] = [A, B, D].map((o) => () => e(o))
      const d = { 'A && B || C': () => or(() => and(a, b), c), 'A || B && C': () => or(a, () => and(b, c)), 'A && (B || C)': () => and(a, () => or(b, c)), '(A || B) && C': () => and(() => or(a, b), c) }[f]()
      return [S.a, S.b, S.c, d].join(' ')
    }
    const ans = run()
    if (log.length === 3 && r.bool(0.85)) return null
    const expr = form.replace('A', '#1').replace('B', '#2').replace('C', '#3').replace('#1', A.txt).replace('#2', B.txt).replace('#3', D.txt)
    const last = ans.split(' ')
    const W = [
      [run('full'), 'This evaluates every operand. In C the right operand of && or || is skipped when the left one already decides the result.'],
      [run('group'), 'This groups the operators in the wrong way. && binds more tightly than ||, and brackets come first.'],
      [run('flip'), 'This mixes up the prefix and the postfix form: x++ gives the old value, ++x the new one.'],
      [[...last.slice(0, 3), 1 - Number(last[3])].join(' '), 'The variables are right, but the truth value of the whole expression is not.'],
      [[V0.a, V0.b, V0.c, last[3]].join(' '), 'The operands that are evaluated do change their variables.'],
    ].filter((x) => x[0] !== ans)
    if (new Set(W.map((x) => x[0])).size < 3) return null
    const src = prog('', `int a = ${V0.a}, b = ${V0.b}, c = ${V0.c}, d;\nd = ${expr};\nprintf("%d %d %d %d", a, b, c, d);`)
    const skipped = [A, B, D].filter((o) => !log.some((l) => l[0] === o.txt))
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\nWhich one of the following is the output of the program?`,
      mcq: { c: [ans, 'Only the operands that are needed are evaluated, from left to right.'], w: W },
      run: { src, out: ans },
      ap: 'Place the brackets by precedence (&& before ||), then evaluate from left to right and stop as soon as the result is known.',
      con: ['Short-circuit evaluation', 'Operator precedence'],
      st: [['Grouping', { 'A && B || C': 'The expression means (first && second) || third.', 'A || B && C': 'The expression means first || (second && third).', 'A && (B || C)': 'The brackets make it first && (second || third).', '(A || B) && C': 'The brackets make it (first || second) && third.' }[form]], ['Operands evaluated, in order', tbl(['Operand', 'Value', 'Counts as'], log.map((l) => [k(l[0]), l[1], l[2]]))], ['Skipped operands', skipped.length ? `${skipped.map((o) => k(o.txt)).join(' and ')} ${skipped.length > 1 ? 'are' : 'is'} not evaluated, so ${skipped.map((o) => o.n).join(' and ')} ${skipped.length > 1 ? 'keep their values' : 'keeps its value'}.` : 'No operand is skipped here.'], ['Output', `a, b, c and d are ${last.join(', ')}.`]],
      pit: ['The result of && and || is always 0 or 1, never the value of an operand.'],
    }
  }),
})

F({
  id: 'pds-switch', s: 'pds', tp: 'c', m: 1, w: 1.4, tpl: 'pds.cloop', tags: ['c-programming', 'loops'], basis: ['cse-2012-cs-3', 'cse-2024-2-cs-3', 'cse-2025-2-cs-23'],
  gen: (r) => until(() => {
    const form = r.pick(['mod', 'arr', 'down'])
    const n = r.int(4, 6)
    const labs = r.shuffle([0, 1, 2, 'default'])
    const m = 4
    const arr = range(1, n).map(() => r.int(0, 5))
    const body = labs.map((l, i) => ({ l, op: r.pick(['+', '+', '-', '*']), c: r.int(1, 4), br: i < 3 && r.bool(0.45) }))
    for (const b of body) if (b.op === '*') b.c = 2
    if (body.filter((b) => b.br).length < 1 || body.filter((b) => !b.br).length < 2 || body.filter((b) => b.op === '*').length > 1) return null
    const x0 = r.int(0, 3)
    let x = x0
    const rows = []
    let fell = 0
    const seq = form === 'mod' ? range(0, n - 1).map((i) => [i, i % m]) : form === 'arr' ? arr.map((v, i) => [i, v]) : range(1, n).reverse().map((i) => [i, i % 3])
    for (const [i, key] of seq) {
      let j = body.findIndex((b) => b.l === key)
      if (j < 0) j = body.findIndex((b) => b.l === 'default')
      const did = []
      for (; j < 4; j++) { const b = body[j]; x = b.op === '+' ? x + b.c : b.op === '-' ? x - b.c : x * b.c; did.push(`x ${b.op}= ${b.c}`); if (b.br) break }
      if (did.length > 1) fell++
      rows.push([i, key, did.map(k).join(', '), x])
    }
    if (fell < 2 || Math.abs(x) > 200) return null
    const ex = form === 'mod' ? `i % ${m}` : form === 'arr' ? 'a[i]' : 'i % 3'
    const loop = form === 'down' ? `for (i = ${n}; i > 0; i--)` : `for (i = 0; i < ${n}; i++)`
    const src = prog('', `int i, x = ${x0};\n${form === 'arr' ? `int a[${n}] = {${arr.join(', ')}};\n` : ''}${loop} {\n    switch (${ex}) {\n${body.map((b) => `        ${b.l === 'default' ? 'default' : `case ${b.l}`}: x ${b.op}= ${b.c};${b.br ? ' break;' : ''}`).join('\n')}\n    }\n}\nprintf("%d", x);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: x, run: { src, out: String(x) },
      ap: 'In each pass, jump to the matching label (or to default if there is none) and run every statement below it until a break.',
      con: ['switch statement', 'Fall-through'],
      st: [['Where each label leads', body.map((b, i) => `- ${b.l === 'default' ? 'default' : `case ${b.l}`}: ${(() => { const o = []; for (let j = i; j < 4; j++) { o.push(`x ${body[j].op}= ${body[j].c}`); if (body[j].br) break } return o.map(k).join(', then ') })()}`).join('\n')], ['Trace', tbl(['i', k(ex), 'Statements run', 'x after'], rows)], ['Output', `The loop ends with $x = ${x}$.`]],
      pit: ['The place of default matters: when control reaches it by fall-through it is executed, and without a break control falls out of it too.'],
    }
  }),
})

pool({
  id: 'pds-pool-str', s: 'pds', tp: 'c', m: 1, w: 1.5, tpl: 'pds.cptr', tags: ['c-programming', 'strings', 'arrays'], basis: ['cse-2022-cs-33', 'cse-2024-2-cs-23', 'cse-2025-2-cs-9'],
  stem: 'Which of the following statements about strings in C is/are TRUE?',
  idea: 'A string is an array of characters that ends with a null character. An array has its own storage and cannot be assigned; a pointer can be changed, but the string literal it points to must not be modified.',
  items: [
    ['After `char s[] = "gate";`, the assignment `s[0] = \'l\';` is allowed.', true, 'The array s is a modifiable copy of the literal.'],
    ['After `char *p = "gate";`, the assignment `p[0] = \'l\';` has undefined behaviour.', true, 'p points to a string literal, and modifying it has undefined behaviour.'],
    ['After `char s[5];`, the statement `s = "gate";` copies the string into s.', false, 'An array cannot be the left side of an assignment, so this does not compile.'],
    ['After `char *p = "gate";`, the statement `p = "exam";` is valid.', true, 'It changes only the pointer, which now points to another literal.'],
    ['After `char s[10] = "gate";`, all the elements from `s[4]` to `s[9]` are null characters.', true, 'When an initialiser is shorter than the array, the rest is filled with zeros.'],
    ['After `char s[4] = "gate";`, `strlen(s)` is guaranteed to return 4.', false, 'There is no room for the null character, so strlen reads past the end of the array.'],
    ['`strlen("ga\\0te")` returns 2.', true, 'strlen stops at the first null character.'],
    ['`sizeof("gate")` is 4.', false, 'The literal is an array of 5 characters, with the null character included.'],
    ['After `char *p = "gate";`, `printf("%s", p + 2);` prints te.', true, 'Printing starts at the third character and goes on to the null character.'],
    ['After `char s[] = "gate", t[] = "gate";`, the expression `s == t` has the value 1.', false, 'It compares the addresses of two different arrays, not their characters.'],
    ['The expression `"gate"[1]` has the value `\'a\'`.', true, 'A string literal is an array, and it can be indexed like any other array.'],
    ['`strcpy(p, q)` allocates new memory for the copy.', false, 'It only copies characters to the place p points to; the caller must provide enough room there.'],
    ['`"a"` and `\'a\'` have the same type in C.', false, 'The first is an array of two characters, and the second is a character constant, which is an int in C.'],
    ['`strlen(s)` takes time proportional to the length of the string.', true, 'The length is not stored anywhere, so the characters are counted up to the null character.'],
    ['After `char s[] = "gate";`, the statement `s++;` makes s point to the second character.', false, 'The name of an array is not a variable that can be changed, so this does not compile.'],
    ['After `char *p = "gate";`, the loop `while (*p) p++;` ends with p pointing to the null character.', true, 'The loop stops at the first character whose value is 0.'],
  ],
})

F({
  id: 'pds-macro', s: 'pds', tp: 'c', m: 1, w: 1.2, tpl: 'pds.cparam', tags: ['c-programming', 'macro', 'operator-precedence'], basis: ['cse-2024-2-cs-3', 'cse-2016-1-cs-15', 'cse-2018-cs-29'],
  gen: (r) => until(() => {
    const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 6)]
    const N = r.int(3, 12) * a
    const tr = Math.trunc
    const V = r.pick([
      { d: '#define SQ(x) x * x', e: ['SQ(a + b)', 'a + b * a + b', a + b * a + b, (a + b) ** 2], f: [`${N} / SQ(a)`, `${N} / a * a`, tr(N / a) * a, tr(N / (a * a))] },
      { d: '#define SQ(x) (x) * (x)', e: [`${N} / SQ(a)`, `${N} / (a) * (a)`, tr(N / a) * a, tr(N / (a * a))], f: ['SQ(a - b)', '(a - b) * (a - b)', (a - b) ** 2, (a - b) ** 2] },
      { d: '#define DBL(x) (x) + (x)', e: [`${c} * DBL(a)`, `${c} * (a) + (a)`, c * a + a, c * 2 * a], f: [`DBL(b) * ${c}`, `(b) + (b) * ${c}`, b + b * c, 2 * b * c] },
      { d: '#define MUL(x, y) x * y', e: ['MUL(a + 1, b - 1)', 'a + 1 * b - 1', a + b - 1, (a + 1) * (b - 1)], f: ['MUL(a, b + 2)', 'a * b + 2', a * b + 2, a * (b + 2)] },
      { d: '#define DIFF(x, y) x - y', e: ['DIFF(a, b - 1)', 'a - b - 1', a - b - 1, a - (b - 1)], f: [`${c} * DIFF(b, a)`, `${c} * b - a`, c * b - a, c * (b - a)] },
      { d: '#define AVG(x, y) x + y / 2', e: ['AVG(a, b)', 'a + b / 2', a + tr(b / 2), tr((a + b) / 2)], f: [`${c} * AVG(b, a)`, `${c} * b + a / 2`, c * b + tr(a / 2), c * tr((a + b) / 2)] },
      { d: '#define MAX(x, y) ((x) > (y) ? (x) : (y))', e: ['MAX(a++, b++)', '((a++) > (b++) ? (a++) : (b++))', a > b ? a + 1 : b + 1, Math.max(a, b)], f: ['a + b', 'a + b', a + b + 3, a + b + 2], max: true },
    ])
    const op = V.max ? '+' : r.pick(['+', '-'])
    const v = op === '+' ? V.e[2] + V.f[2] : V.e[2] - V.f[2]
    const naive = op === '+' ? V.e[3] + V.f[3] : V.e[3] - V.f[3]
    if (v === naive || (V.max && a === b)) return null
    const src = prog(V.d, `int a = ${a}, b = ${b};\nint u = ${V.e[0]};\nint v = ${V.f[0]};\nprintf("%d", u ${op} v);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: v, run: { src, out: String(v) },
      ap: 'A macro is replaced as text before compilation. Write the expanded expressions first, then apply the usual precedence rules.',
      con: ['Macro expansion', 'Operator precedence'],
      st: [['Expand the macro', `- ${k(V.e[0])} becomes ${k(V.e[1])}\n${V.max ? '- The larger of a and b is increased twice, the other one once.' : `- ${k(V.f[0])} becomes ${k(V.f[1])}`}`], ['Evaluate', `$u = ${V.e[2]}$ and $v = ${V.f[2]}$.${V.max ? ` The condition uses the old values. Then the chosen variable is read, already increased once, and increased again. Now a is ${a > b ? a + 2 : a + 1} and b is ${a > b ? b + 1 : b + 2}.` : ''}`], ['Output', `$${V.e[2]} ${op} ${V.f[2] < 0 ? `(${V.f[2]})` : V.f[2]} = ${v}$`]],
      pit: [V.max ? 'An argument with a side effect can be evaluated twice, even in a macro with all its brackets.' : `A function call would give ${naive}. The missing brackets in the macro change the grouping.`],
    }
  }),
})

F({
  id: 'pds-stack-pos', s: 'pds', tp: 'stacks-queues', m: 1, w: 1.4, tpl: 'pds.sqtrace', tags: ['stack', 'counting', 'catalan-number'], basis: ['cse-2024-2-cs-38', 'cse-2026-2-cs-40', 'cse-2023-cs-49'],
  gen(r) {
    const n = r.int(5, 7)
    const cat = (x) => C(2 * x, x) / (x + 1)
    const brute = (ok) => { let c = 0; const go = (nx, st, out) => { if (out.length === n) { if (ok(out)) c++; return } if (nx <= n) go(nx + 1, [...st, nx], out); if (st.length) go(nx, st.slice(0, -1), [...out, st.at(-1)]) }; go(1, [], []); return c }
    const base = `The integers 1, 2, …, ${n} are pushed in this order into an initially empty stack. Pops may be done at any time between pushes when the stack is not empty, each popped integer is printed, and at the end the stack is empty.`
    const v = r.pick(['last', 'pos1', 'cap', 'cap', 'cap'])
    if (v !== 'cap') {
      const j = r.int(2, n - 1)
      const last = v === 'last'
      return {
        t: `${base} The number of different output sequences in which ${last ? `the last integer printed is ${j}` : `the integer 1 is the ${['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][j]} integer printed`} is ______.`,
        nat: cat(j - 1) * cat(n - j), chk: () => brute((o) => (last ? o.at(-1) === j : o[j - 1] === 1)),
        ap: last ? `If ${j} is printed last, look at what must happen before ${j} is pushed and while it is on the stack.` : 'The integer 1 is at the bottom of the stack until it is popped. Look at what is printed before it and after it.',
        con: ['Stack permutations', 'Catalan numbers'],
        st: [['Split the integers', last ? `When ${j} is pushed, any smaller integer still on the stack would lie below it and be printed after it. So 1 to ${j - 1} are all printed before ${j} is pushed. ${j + 1 === n ? `The integer ${n} is` : `The integers ${j + 1} to ${n} are`} pushed and popped above ${j}.` : `Everything printed before 1 lies above it, so ${j === 2 ? 'this is exactly the integer 2' : `these are exactly the integers 2 to ${j}, in some order`}. After 1 is popped the stack is empty, and ${j + 1 === n ? `only ${n} is left` : `${j + 1} to ${n} follow`}.`], ['Count each part', `$m$ integers have $\\frac{1}{m+1}\\binom{2m}{m}$ stack orders. For $m = ${j - 1}$: $\\frac{1}{${j}} \\times ${C(2 * j - 2, j - 1)} = ${cat(j - 1)}$. For $m = ${n - j}$: $\\frac{1}{${n - j + 1}} \\times ${C(2 * n - 2 * j, n - j)} = ${cat(n - j)}$.`], ['Multiply', `$${cat(j - 1)} \\times ${cat(n - j)} = ${cat(j - 1) * cat(n - j)}$`]],
        pit: ['The two parts are independent, so their numbers are multiplied, not added.'],
      }
    }
    return until(() => {
      const st = []; const o = []; let nx = 1; let hi = 0
      while (o.length < n) { if (nx <= n && (!st.length || r.bool(0.55))) { st.push(nx++); hi = Math.max(hi, st.length) } else o.push(st.pop()) }
      if (hi < 3 || hi > n - 1) return null
      let mx = 0
      const rows = o.map((x, i) => { mx = Math.max(mx, x); return [x, mx, i, mx - i] })
      const need = Math.max(...rows.map((x) => x[3]))
      const at = r.int(2, n - 2)
      const ask = r.bool(0.6)
      const left = rows[at - 1][3] - 1
      return {
        t: `${base} The integers are printed in the order ${o.join(', ')}. ${ask ? 'The smallest capacity of the stack (the largest number of integers it can hold) for which this output is possible is ______.' : `Each integer is pushed as late as possible. The number of integers on the stack just after the ${['', 'first', 'second', 'third', 'fourth', 'fifth'][at]} integer is printed is ______.`}`,
        nat: ask ? need : left, chk: () => { const q = []; let z = 1; let h = 0; const L = []; for (const x of o) { while (z <= x) { q.push(z++); h = Math.max(h, q.length) } q.pop(); L.push(q.length) } return ask ? h : L[at - 1] },
        ap: 'Before x is printed, every integer up to the largest one printed so far must have been pushed. Subtract the ones that are already gone.',
        con: ['Stack permutations'],
        st: [['Stack size before each pop', tbl(['Printed', 'Pushed so far', 'Printed before', 'On the stack before the pop'], rows)], ['Answer', ask ? `The largest number in the last column gives the capacity $= ${need}$.` : `Before that pop there are ${left + 1} integers, so after it there are $${left + 1} - 1 = ${left}$.`]],
      }
    })
  },
})

pool({
  id: 'pds-pool-tree', s: 'pds', tp: 'trees', m: 1, w: 1.5, tpl: 'pds.treetrav', tags: ['binary-tree', 'tree-traversal', 'preorder', 'postorder'], basis: ['cse-2018-cs-20', 'cse-2021-2-cs-16', 'cse-2026-2-cs-2'],
  stem: 'Consider binary trees with at least two nodes, in which all nodes have distinct labels. Which of the following statements is/are TRUE?',
  idea: 'Preorder visits a node before its subtrees, postorder after them and inorder between them. Test each claim on a chain and on a root with two children.',
  items: [
    ['The preorder and the inorder traversals together determine the binary tree uniquely.', true, 'Preorder gives the root, and inorder splits the other nodes into left and right.'],
    ['The preorder and the postorder traversals together always determine the binary tree uniquely.', false, 'A root with one child has the same two sequences whether the child is on the left or on the right.'],
    ['If every internal node has exactly two children, the preorder and the postorder traversals together determine the tree uniquely.', true, 'The second node of the preorder is the root of the left subtree, and its place in the postorder tells where that subtree ends.'],
    ['The leaves appear in the same relative order in the preorder, inorder and postorder traversals.', true, 'All three visit the left subtree completely before the right subtree.'],
    ['The last node of the inorder traversal is always a leaf.', false, 'It has no right child, but it may have a left child.'],
    ['The last node of the preorder traversal is always a leaf.', true, 'A node with a child is followed by that child.'],
    ['The first node of the postorder traversal is always a leaf.', true, 'A node is printed only after its children.'],
    ['The first node of the inorder traversal is always a leaf.', false, 'It has no left child, but it may have a right child.'],
    ['If the preorder and the inorder traversals are the same, no node has a left child.', true, 'A left child comes after its parent in preorder but before it in inorder.'],
    ['If the postorder and the inorder traversals are the same, no node has a right child.', true, 'A right child comes before its parent in postorder but after it in inorder.'],
    ['If the preorder traversal is the reverse of the postorder traversal, the tree has exactly two nodes.', false, 'This holds for every tree in which each node has at most one child, whatever its size.'],
    ['If node u comes before node v in the preorder traversal, u is an ancestor of v.', false, 'u may also be in a left subtree while v is in the matching right subtree.'],
    ['If node u comes before node v in the preorder traversal and after v in the postorder traversal, u is an ancestor of v.', true, 'Without an ancestor relation, both traversals would show u and v in the same order.'],
    ['A recursive inorder traversal of a tree with $n$ nodes always needs only $O(\\log n)$ stack space.', false, 'The depth of the recursion is the height of the tree, which can be $n - 1$.'],
    ['The postorder and the inorder traversals together determine the binary tree uniquely.', true, 'The last node of the postorder is the root, and inorder splits the rest.'],
  ],
})

/* A small machine for pointer statements on nodes A to G and a new node N. */
function linkRun(stmts, vars) {
  const ids = [...'ABCDEFG']
  const nx = { X: 'X', N: 'X' }
  const pv = { X: 'X', N: 'X' }
  ids.forEach((x, i) => { nx[x] = ids[i + 1] ?? 'X'; pv[x] = ids[i - 1] ?? 'X' })
  const S = { ...vars }
  const at = (parts) => parts.reduce((cur, f, i) => (i ? (f === 'next' ? nx[cur] : pv[cur]) : S[f]), null)
  let lost = null
  for (const z of stmts) {
    const [l, rr] = z.split(' = ').map((e) => e.split('->'))
    if (l.length > 1 && at(l.slice(0, -1)) === 'X') lost ??= [z, l.slice(0, -1).join('->')]
    const v = at(rr)
    if (l.length === 1) S[l[0]] = v
    else (l.at(-1) === 'next' ? nx : pv)[at(l.slice(0, -1))] = v
  }
  return { nx, pv, S, lost }
}
F({
  id: 'pds-ll-order', s: 'pds', tp: 'linked-lists', m: 1, w: 1.6, tpl: 'pds.llcode', tags: ['linked-list', 'pointers', 'c-programming'], basis: ['cse-2026-1-cs-29', 'cse-2025-1-cs-52', 'cse-2021-2-cs-35'],
  gen: (r) => until(() => {
    const [p, q, h] = r.pick([['p', 'q', 'head'], ['x', 'y', 'first'], ['cur', 'tmp', 'head'], ['s', 't', 'list']])
    const at = r.int(2, 3) // p points to C or D
    const L = [...'ABCDEFG']
    const P = L[at]
    const ins = (i, y) => [...L.slice(0, i), y, ...L.slice(i)]
    const T = r.pick([
      { dbl: true, task: `insert the new node N, to which ${k(q)} points, just after node ${P}`, want: ins(at + 1, 'N'), vars: { [q]: 'N' }, sets: [[`${q}->prev = ${p}`, `${q}->next = ${p}->next`, `${p}->next->prev = ${q}`, `${p}->next = ${q}`], [`${q}->prev = ${p}`, `${q}->next = ${p}->next`, `${p}->next = ${q}`, `${q}->next->prev = ${q}`]] },
      { dbl: true, task: `insert the new node N, to which ${k(q)} points, just before node ${P}`, want: ins(at, 'N'), vars: { [q]: 'N' }, sets: [[`${q}->next = ${p}`, `${q}->prev = ${p}->prev`, `${p}->prev->next = ${q}`, `${p}->prev = ${q}`], [`${q}->next = ${p}`, `${q}->prev = ${p}->prev`, `${p}->prev = ${q}`, `${q}->prev->next = ${q}`]] },
      { dbl: false, task: `exchange the two nodes that follow node ${P} (${L[at + 1]} and ${L[at + 2]}) by changing pointers only. Before the statements, ${k(q)} points to node ${L[at + 1]}`, want: [...L.slice(0, at + 1), L[at + 2], L[at + 1], ...L.slice(at + 3)], vars: { [q]: L[at + 1] }, sets: [[`${p}->next = ${q}->next`, `${q}->next = ${p}->next->next`, `${p}->next->next = ${q}`], [`${p}->next = ${q}->next`, `${q}->next = ${q}->next->next`, `${p}->next->next = ${q}`]] },
      { dbl: false, head: true, task: `move the node just after ${P} to the front of the list. ${k(h)} points to node A before the statements and must point to the first node after them, and ${k(q)} is a free pointer variable`, want: [L[at + 1], ...L.filter((x) => x !== L[at + 1])], vars: { [q]: 'X', [h]: 'A' }, sets: [[`${q} = ${p}->next`, `${p}->next = ${q}->next`, `${q}->next = ${h}`, `${h} = ${q}`]] },
    ])
    const vars = { [p]: P, ...T.vars }
    const judge = (ss) => {
      const { nx, pv, S, lost } = linkRun(ss, vars)
      if (lost) return [false, `The statement ${lost[0]} uses ${lost[1]} before it points to a node of the list.`]
      let c = T.head ? S[h] : 'A'
      const seq = []
      while (c !== 'X' && seq.length < 10) { seq.push(c); c = nx[c] }
      const okN = seq.join() === T.want.join()
      if (!okN) return [false, seq.length > 8 ? `Following next from the first node gives ${seq.slice(0, 7).join(' → ')} → …, which never ends.` : `Following next from the first node gives ${seq.join(' → ')}.`]
      if (T.dbl) for (let i = 1; i < T.want.length; i++) if (pv[T.want[i]] !== T.want[i - 1]) return [false, `The next pointers are right, but the prev pointer of node ${T.want[i]} ${pv[T.want[i]] === 'X' ? 'is not set correctly' : `points to ${pv[T.want[i]]}`} instead of ${T.want[i - 1]}.`]
      return [true, 'No pointer is overwritten before its old value has been used, and all the links are right at the end.']
    }
    const all = T.sets.flatMap(perms).map((ss) => [ss, ...judge(ss)])
    const nT = r.int(1, 2)
    const good = all.filter((x) => x[1])
    const bad = all.filter((x) => !x[1])
    if (good.length < nT || bad.length < 4 - nT) return null
    const o = r.shuffle([...r.sample(good, nT), ...r.sample(bad, 4 - nT)])
    if (new Set(o.map((x) => x[0].join())).size < 4) return null
    // The same test in C, on real nodes; node 7 stands for "nothing", node 8 is N.
    const ix = (x) => (x === 'N' ? 8 : x === 'X' ? 7 : L.indexOf(x))
    const fn = (ss, i) => `int f${i}(void) {\n    struct node *${p} = &n[${ix(P)}]${Object.entries(T.vars).map(([a, b]) => `, *${a} = &n[${ix(b)}]`).join('')};\n    init();\n    ${ss.join(';\n    ')};\n    return ok(${T.head ? h : '&n[0]'});\n}`
    const src = `#include <stdio.h>\nstruct node { struct node *next, *prev; } n[9];\nint want[] = {${T.want.map(ix).join(', ')}};\nvoid init(void) {\n    int i;\n    for (i = 0; i < 9; i++) { n[i].next = &n[7]; n[i].prev = &n[7]; }\n    for (i = 0; i < 6; i++) { n[i].next = &n[i + 1]; n[i + 1].prev = &n[i]; }\n}\nint ok(struct node *c) {\n    int i, m = ${T.want.length};\n    for (i = 0; i < m; i++, c = c->next) {\n        if (c != &n[want[i]]) return 0;\n${T.dbl ? '        if (i && c->prev != &n[want[i - 1]]) return 0;\n' : ''}    }\n    return c == &n[7];\n}\n${o.map((x, i) => fn(x[0], i)).join('\n')}\nint main() {\n    printf("%d %d %d %d", f0(), f1(), f2(), f3());\n    return 0;\n}`
    return {
      t: `A ${T.dbl ? 'doubly' : 'singly'} linked list has the nodes A, B, C, D, E, F, G in this order. Each node has ${T.dbl ? 'the pointer fields next and prev' : 'a pointer field next'}. The pointer ${k(p)} points to node ${P}. The aim is to ${T.task}.\n\nWhich of the following sequences of C statements does/do this correctly?`,
      msq: o.map(([ss, ok, why]) => [k(`${ss.join('; ')};`), ok, why]),
      keep: true, run: { src, out: o.map((x) => (x[1] ? 1 : 0)).join(' ') },
      ap: 'Draw the nodes and execute the statements one by one. A pointer value is lost as soon as the only field that holds it is overwritten.',
      con: ['Pointer updates', T.dbl ? 'Doubly linked list' : 'Singly linked list'],
      st: [['Goal', `After the statements, following next from the first node must give ${T.want.join(' → ')}${T.dbl ? ', and every prev pointer must point to the node before' : ''}.`], ['Execute each sequence', o.map(([, ok, why], i) => `- Option ${'ABCD'[i]}: ${ok ? 'correct' : 'wrong'}. ${why}`).join('\n')], ['Conclude', `${count(nT, 'sequence')} of the four ${nT === 1 ? 'is' : 'are'} correct.`]],
      sc: `Look first for a statement that reads a field after another statement has changed it.`,
    }
  }),
})

F({
  id: 'pds-heap-valid', s: 'pds', tp: 'heaps', m: 1, w: 1.5, tpl: 'pds.heapidx', tags: ['heap', 'max-heap', 'array-representation'], basis: ['cse-2026-1-cs-13', 'cse-2024-1-cs-33', 'cse-2023-cs-2'],
  gen: (r) => until(() => {
    const d = r.pick([2, 2, 2, 3])
    const max = r.bool(0.65)
    const n = d === 2 ? r.int(7, 9) : r.int(8, 10)
    const par = (i) => Math.floor((i - 1) / d)
    const bad = (a) => range(1, n - 1).filter((i) => (max ? a[i] > a[par(i)] : a[i] < a[par(i)]))
    const mk = () => { const pl = r.sample(range(3, 60), n).sort((x, y) => (max ? y - x : x - y)); const a = Array(n); const fr = [0]; for (const x of pl) { const i = fr.splice(r.int(0, fr.length - 1), 1)[0]; a[i] = x; for (let c = d * i + 1; c <= d * i + d && c < n; c++) fr.push(c) } return a }
    const nT = r.int(1, 3)
    const o = []
    while (o.length < 4) {
      const a = mk()
      if (o.length >= nT) { const i = r.int(d + 1, n - 1); [a[i], a[par(i)]] = [a[par(i)], a[i]]; if (bad(a).length !== 1 && r.bool(0.7)) continue }
      if (o.length < nT && a.every((x, i) => !i || (max ? x < a[i - 1] : x > a[i - 1]))) continue
      o.push(a)
    }
    const why = (a) => { const b = bad(a); return b.length ? `${a[b[0]]} at index ${b[0] + 1} is ${max ? 'larger' : 'smaller'} than its parent ${a[par(b[0])]} at index ${par(b[0]) + 1}.` : `Every element is ${max ? 'smaller' : 'larger'} than its parent.` }
    const name = `${d === 2 ? 'binary' : 'ternary'} ${max ? 'max' : 'min'}-heap`
    return {
      t: `${d === 3 ? 'In a ternary heap every node except possibly some near the end has three children, and the tree is filled level by level from the left. ' : ''}A heap is stored level by level in an array whose index starts from 1. Which of the following arrays represent(s) a ${name}?`,
      msq: o.map((a) => [a.join(', '), !bad(a).length, why(a)]),
      ap: `Compare each element with its parent. With indices from 1, the parent of index $i$ is at ${d === 2 ? '$\\lfloor i/2 \\rfloor$' : '$\\lfloor (i + 1)/3 \\rfloor$'}.`,
      con: ['Heap order', 'Array form of a complete tree'],
      st: [['Where the children are', d === 2 ? 'The children of index $i$ are at $2i$ and $2i + 1$.' : 'The children of index $i$ are at $3i - 1$, $3i$ and $3i + 1$.'], ['Test each array', o.map((a) => `- ${a.join(', ')}: ${why(a)}`).join('\n')], ['Conclude', `${count(nT, 'array')} of the four ${nT === 1 ? 'satisfies' : 'satisfy'} the heap order at every node.`]],
      pit: ['Siblings have no order between them, so the array does not have to be sorted.'],
    }
  }),
})

/* ════════ Operating Systems, 1 mark ════════ */
pool({
  id: 'os-pool-ipc', s: 'os', tp: 'processes', m: 1, w: 1.6, tpl: 'os.pstate', tags: ['system-call', 'processes', 'shell'], basis: ['cse-2021-1-cs-14', 'cse-2024-1-cs-47', 'cse-2025-1-cs-19'],
  stem: 'Which of the following statements about system calls and inter-process communication in a UNIX-like operating system is/are TRUE?',
  idea: 'Processes have separate address spaces, so they can share data only with help from the kernel: through a kernel buffer (pipes, messages) or through a region of memory mapped into both.',
  items: [
    ['Once a shared memory region is mapped into two processes, they can exchange data through it without a system call for each access.', true, 'Reads and writes are ordinary memory accesses; the kernel is needed only to set the region up.'],
    ['Message passing allows two processes to communicate without sharing any part of their address spaces.', true, 'The message is copied from one address space to the other through the kernel.'],
    ['Processes that use shared memory do not need any synchronisation.', false, 'The kernel does not order the accesses, so race conditions are possible.'],
    ['A process that reads from an empty pipe, while some process still has the write end open, is blocked by default.', true, 'It waits until data arrives or all the write ends are closed.'],
    ['A `read` from an empty pipe returns 0 when all its write ends are closed.', true, 'This is how the reader learns that no more data can come.'],
    ['An ordinary pipe created with `pipe()` can be used by two processes that have no common ancestor and share no open files.', false, 'The file descriptors of the pipe reach other processes only by inheritance through `fork()`.'],
    ['After `fork()`, a change that the child makes to a global variable is seen by the parent.', false, 'The child has its own copy of the address space.'],
    ['After `fork()`, the child inherits copies of the open file descriptors of the parent.', true, 'Both descriptors refer to the same open file, so a pipe can connect the two processes.'],
    ['A successful call to `exec` creates a new process with a new process identifier.', false, 'It replaces the program of the calling process, which keeps its identifier.'],
    ['A successful call to `exec` does not return to the calling program.', true, 'The code that made the call has been replaced by the new program.'],
    ['A system call switches the CPU from user mode to kernel mode.', true, 'It is made with a trap instruction, which enters the kernel at a fixed place.'],
    ['Every system call causes a context switch to another process.', false, 'The kernel can serve the call and return to the same process.'],
    ['A child process that has ended, but whose parent has not yet called `wait`, still has an entry in the process table.', true, 'The entry keeps its exit status for the parent. Such a process is called a zombie.'],
    ['The standard library function `strlen` needs a system call to do its work.', false, 'It only reads the memory of the calling process, in user mode.'],
    ['A process that writes to a full pipe is blocked by default until some data has been read from it.', true, 'The kernel buffer of a pipe has a limited size.'],
  ],
})

pool({
  id: 'os-pool-fs', s: 'os', tp: 'files', m: 1, w: 1.6, tpl: 'os.fsalloc', tags: ['inode', 'directory', 'free-space-management'], basis: ['cse-2021-1-cs-15', 'cse-2017-2-cs-8', 'cse-2025-1-cs-41'],
  stem: 'Which of the following statements about file systems is/are TRUE?',
  idea: 'Ask where each piece of information is stored: names are in directories, the attributes and block addresses of a UNIX file are in its i-node, and the allocation method decides which accesses are cheap.',
  items: [
    ['In a UNIX file system the name of a file is stored in its i-node.', false, 'The name is in the directory entry, which holds the i-node number.'],
    ['Two hard links to the same file refer to the same i-node.', true, 'They are two directory entries with the same i-node number.'],
    ['Removing one of two hard links to a file frees the data blocks of the file.', false, 'The blocks are freed only when the link count becomes 0 and no process has the file open.'],
    ['A symbolic link can be left pointing to a file that no longer exists.', true, 'It stores only a path name and is not counted in the link count of the file.'],
    ['Contiguous allocation can suffer from external fragmentation.', true, 'The free space is broken into pieces, and a file needs one piece that is large enough.'],
    ['Linked allocation can suffer from external fragmentation.', false, 'Any free block can be used for any file.'],
    ['With contiguous allocation, any block of a file can be read with one disk access if its starting block and length are in memory.', true, 'The address is the starting block plus the block number inside the file.'],
    ['With linked allocation, where each block stores the address of the next one, direct access to the $k$-th block takes one disk access.', false, 'The blocks before it must be read to follow the links.'],
    ['If the whole file allocation table (FAT) is in memory, the $k$-th block of a file can be read with one disk access.', true, 'The links are followed in memory, and only the data block is read from the disk.'],
    ['With indexed allocation, even a file of one data block needs an index block of its own.', true, 'This is the space overhead of the method for small files.'],
    ['Checking that a new file name is not already present in a directory kept as an unsorted list requires a scan of the whole directory.', true, 'The name could be in any entry, so all of them are compared.'],
    ['The size of a free-space bitmap grows when more disk blocks become free.', false, 'It has one bit for every block of the disk, free or not.'],
    ['Internal fragmentation in the last block of a file occurs with contiguous, linked and indexed allocation.', true, 'Space is given in whole blocks in all three methods.'],
    ['Opening a file copies all of its data blocks into memory.', false, 'Opening finds the file and brings its control information into memory; data is read when it is asked for.'],
  ],
})

F({
  id: 'os-addr-split', s: 'os', tp: 'memory-mgmt', m: 1, w: 1.7, tpl: 'os.ptsize', tags: ['paging', 'page-table', 'virtual-memory'], basis: ['cse-2025-1-cs-4', 'cse-2024-2-cs-54', 'cse-2015-1-cs-12'],
  gen: (r) => until(() => {
    const v = r.pick(['phys', 'hex', 'span'])
    if (v === 'phys') {
      const ps = r.pick([100, 200, 256, 500, 512, 1024, 2048])
      const n = 6
      const pt = r.sample(range(0, 15), n)
      const pg = r.int(1, n - 1)
      const off = r.int(3, ps - 4)
      const L = pg * ps + off
      const A = pt[pg] * ps + off
      if (A === L) return null
      return {
        t: `A system uses paging with a page size of ${ps} bytes. The page table of a process is given below; pages and frames are numbered from 0.\n\n${tbl(['Page', ...range(0, n - 1)], [['Frame', ...pt]])}\n\nThe physical address, in decimal, for the logical address ${L} is ______.`,
        nat: A, chk: () => { let a = L; let q = 0; while (a >= ps) { a -= ps; q++ } return pt[q] * ps + a },
        ap: 'Divide the logical address by the page size: the quotient is the page number and the remainder is the offset, which does not change.',
        con: ['Paging', 'Address translation'],
        st: [['Page number and offset', `$${L} = ${pg} \\times ${ps} + ${off}$, so the page number is ${pg} and the offset is ${off}.`], ['Frame', `The page table maps page ${pg} to frame ${pt[pg]}.`], ['Physical address', `$${pt[pg]} \\times ${ps} + ${off} = ${pt[pg] * ps} + ${off} = ${A}$`]],
      }
    }
    if (v === 'span') {
      const ps = r.pick([1024, 2048, 4096])
      const st = r.int(3, 40) * 100 + r.int(0, 99)
      const el = r.pick([4, 8])
      const len = el * r.int(700, 3000)
      const a = Math.floor(st / ps)
      const z = Math.floor((st + len - 1) / ps)
      if (st % el || z - a + 1 === Math.ceil(len / ps)) return null
      return {
        t: `An array of ${len / el} elements of ${el} bytes each is stored in consecutive logical addresses, starting at logical address ${st} (decimal). The page size is ${ps} bytes. The number of different pages that contain at least one byte of the array is ______.`,
        nat: z - a + 1, chk: () => new Set(range(st, st + len - 1).map((x) => Math.floor(x / ps))).size,
        ap: 'Find the page of the first byte and the page of the last byte. All the pages between them are used as well.',
        con: ['Paging', 'Page number'],
        st: [['First and last byte', `The array takes ${len} bytes, so its last byte is at $${st} + ${len} - 1 = ${st + len - 1}$.`], ['Their pages', `$\\lfloor ${st}/${ps} \\rfloor = ${a}$ and $\\lfloor ${st + len - 1}/${ps} \\rfloor = ${z}$`], ['Count', `$${z} - ${a} + 1 = ${z - a + 1}$`]],
        pit: [`Rounding ${len}/${ps} up gives only ${Math.ceil(len / ps)}. The array does not start at the beginning of a page, so it touches one page more.`],
      }
    }
    const pb = r.pick([10, 11, 13, 14])
    const va = r.pick([20, 24, 28])
    const a = r.int(2 ** (va - 3), 2 ** va - 1)
    const H = (x) => x.toString(16).toUpperCase()
    const pr = (b) => `Page number ${H(Math.floor(a / 2 ** b))}, offset ${H(a % 2 ** b)}`
    const nib = pb > 12 ? 12 : pb > 10 ? 12 : 8
    const W = [
      [pr(nib), `This takes the last ${nib / 4} hexadecimal digits as the offset, which is a page of ${mb(2 ** nib)}.`],
      [pr(pb + 1), 'This takes one bit too many for the offset.'],
      [pr(pb - 1), 'This takes one bit too few for the offset.'],
      [pr(16), 'This takes four hexadecimal digits as the offset, which is a page of 64 KB.'],
    ]
    return {
      t: `A system uses ${va}-bit logical addresses and a page size of ${mb(2 ** pb)}. Which one of the following gives the page number and the page offset, in hexadecimal, for the logical address ${H(a)} (hexadecimal)?`,
      mcq: { c: [pr(pb), `The low ${pb} bits are the offset and the other bits are the page number.`], w: r.shuffle(W) },
      chk: () => Math.floor(a / 2 ** pb) * 2 ** pb + (a % 2 ** pb) === a && parseInt(a.toString(2).slice(0, -pb), 2) === Math.floor(a / 2 ** pb),
      ap: `Write the address in binary. The page size ${mb(2 ** pb)} $= 2^{${pb}}$ bytes tells how many low bits are the offset.`,
      con: ['Paging', 'Page offset'],
      st: [['Binary form', `${H(a)} in binary is ${k(a.toString(2).padStart(va, '0').replace(/(.{4})(?=.)/g, '$1 '))}.`], ['Split the bits', `The last ${pb} bits, ${k((a % 2 ** pb).toString(2).padStart(pb, '0'))}, are the offset: ${H(a % 2 ** pb)}. The other ${va - pb} bits, ${k(Math.floor(a / 2 ** pb).toString(2).padStart(va - pb, '0'))}, are the page number: ${H(Math.floor(a / 2 ** pb))}.`]],
      pit: [`${pb} is not a multiple of 4, so the border between page number and offset lies inside a hexadecimal digit.`],
    }
  }),
})

F({
  id: 'os-cs-util', s: 'os', tp: 'scheduling', m: 1, w: 1.8, tpl: 'os.schedcalc', tags: ['cpu-scheduling', 'round-robin', 'context-switch'], basis: ['cse-2025-1-cs-28', 'cse-2025-2-cs-16', 'cse-2024-2-cs-27'],
  gen: (r) => until(() => {
    const v = r.pick(['util', 'util', 'gap', 'over'])
    const s = r.int(1, 5)
    if (v === 'util') {
      const T = r.int(12, 90)
      const q = r.bool(0.7) ? r.int(5, 40) : T + r.int(5, 60)
      const n = Math.ceil(T / q)
      if (n > 6 || (T % q === 0)) return null
      const u = (100 * T) / (T + n * s)
      return {
        t: `A system uses round robin scheduling with a time quantum of ${q} ms, and there are always many processes in the ready queue. Every process runs for exactly ${T} ms of CPU time and then blocks for I/O. A context switch takes ${s} ms. It is needed whenever a process blocks or its quantum ends. The CPU utilisation (the share of time spent running processes), in percent, is ______.`,
        nat: { v: u, dp: 1 }, chk: () => { let run = 0; let all = 0; for (let i = 0; i < 1000; i++) { let left = T; while (left > 0) { const x = Math.min(q, left); run += x; all += x + s; left -= x } } return (100 * run) / all },
        ap: 'Follow one process until it blocks. Count how many times it gets the CPU, because each time costs one context switch.',
        con: ['CPU utilisation', 'Context-switch overhead'],
        st: [['Turns on the CPU', q > T ? `The quantum is longer than ${T} ms, so the process blocks before its quantum ends and needs $n = 1$ turn.` : `$n = \\lceil ${T}/${q} \\rceil = ${n}$ turns; the last one is shorter than the quantum.`], ['Time used', `Useful time: ${T} ms. Overhead: $${n} \\times ${s} = ${n * s}$ ms.`], ['Utilisation', `$\\frac{${T}}{${T} + ${n * s}} \\times 100 \\approx ${fx(u, 2)}\\%$`]],
        pit: [q > T ? 'A process that blocks early does not use up the rest of its quantum.' : 'Using quantum/(quantum + switch) is wrong here, because the last turn is shorter than the quantum.'],
      }
    }
    if (v === 'gap') {
      const n = r.int(4, 12)
      const q = r.int(4, 30)
      const t = (n - 1) * q + n * s
      return {
        t: `${n} processes that never block share one CPU under round robin scheduling. A context switch takes ${s} ms. The time from the end of one turn of a process to the start of its next turn must be at most ${t} ms. The largest time quantum, in ms, that guarantees this is ______.`,
        nat: q, chk: () => { let b = 0; for (let x = 1; x < 200; x++) { let tm = 0; for (let i = 0; i < n - 1; i++) tm += s + x; tm += s; if (tm <= t) b = x } return b },
        ap: `Between two turns of a process, the other ${n - 1} processes run once each, and there is a context switch before every turn.`,
        con: ['Round robin', 'Context switch'],
        st: [['What happens between two turns', `${n - 1} quanta of the other processes and ${n} context switches: one before each of the ${n - 1} turns and one more before the process itself runs again.`], ['Condition', `$${n - 1}q + ${n} \\times ${s} \\le ${t}$`], ['Solve', `$q \\le \\frac{${t} - ${n * s}}{${n - 1}} = ${q}$`]],
        pit: [`Counting only ${n - 1} context switches gives a quantum that is slightly too large.`],
      }
    }
    const x = r.pick([2, 4, 5, 10, 20, 25])
    const q = (s * (100 - x)) / x
    return {
      t: `Processes that never block share one CPU under round robin scheduling, and every turn lasts for the whole time quantum. A context switch takes ${s * 100} microseconds. The smallest time quantum, in microseconds, for which at most ${x}% of the total time is spent on context switches is ______.`,
      nat: q * 100, chk: () => { let z = 1; while (s * 100 * 100 > x * (z + s * 100)) z++; return z },
      ap: 'In every cycle there is one quantum of useful work and one context switch.',
      con: ['Round robin', 'Context-switch overhead'],
      st: [['Overhead', `$\\frac{${s * 100}}{q + ${s * 100}} \\le \\frac{${x}}{100}$`], ['Solve', `$q + ${s * 100} \\ge \\frac{${s * 100} \\times 100}{${x}} = ${(s * 10000) / x}$`], ['Quantum', `$q \\ge ${(s * 10000) / x} - ${s * 100} = ${q * 100}$`]],
      pit: ['The share is taken of the total time, quantum plus switch, not of the quantum alone.'],
    }
  }),
})

F({
  id: 'os-segaddr', s: 'os', tp: 'memory-mgmt', m: 1, w: 1.6, tpl: 'os.pagefacts', tags: ['segmentation', 'address-space', 'protection'], basis: ['cse-2024-2-cs-14', 'cse-2024-1-cs-52', 'cse-2026-1-cs-44'],
  gen: (r) => until(() => {
    const n = r.int(4, 5)
    const len = range(1, n).map(() => r.int(6, 90) * 10)
    let at = r.int(1, 6) * 100
    const base = Array(n)
    for (const i of r.shuffle(range(0, n - 1))) { base[i] = at; at += len[i] + r.int(1, 30) * 10 }
    const ro = range(0, n - 1).map(() => r.bool(0.4))
    if (!ro.includes(true) || !ro.includes(false)) return null
    const kinds = r.pick([['ok', 'trap', 'edge', 'write'], ['ok', 'ok', 'edge', 'trap'], ['ok', 'edge', 'write', 'ok'], ['trap', 'ok', 'write', 'okw']])
    const o = kinds.map((kd) => {
      const i = r.pick(range(0, n - 1).filter((j) => (kd === 'write' ? ro[j] : kd === 'okw' ? !ro[j] : true)))
      const L = len[i]
      const d = kd === 'edge' ? r.pick([L, L - 1]) : kd === 'trap' ? L + r.int(1, 90) : r.int(5, L - 2)
      const wr = kd === 'write' || kd === 'okw'
      const trap = d >= L || (wr && ro[i])
      const why = d >= L ? `The offset ${d} is not less than the length ${L} of segment ${i}, so the hardware traps to the operating system.` : wr && ro[i] ? `The offset ${d} is less than ${L}, but segment ${i} is read-only, so a write to it causes a trap.` : `The offset ${d} is less than the length ${L}, so the address is $${base[i]} + ${d} = ${base[i] + d}$.`
      const say = r.bool()
      const op = wr ? 'write to' : 'read from'
      return say ? [`A ${op} the logical address (${i}, ${d}) causes a trap.`, trap, why] : [`A ${op} the logical address (${i}, ${d}) accesses the physical address ${base[i] + d}.`, !trap, why]
    })
    if (!o.some((x) => x[1]) || new Set(o.map((x) => x[0])).size < 4 || new Set(o.map((x) => /\((.*?)\)/.exec(x[0])[1])).size < 4) return null
    return {
      t: `A system uses segmentation. A logical address is written as (segment number, offset). The segment table of a process is given below, with decimal values in bytes.\n\n${tbl(['Segment', 'Base', 'Length', 'Access'], range(0, n - 1).map((i) => [i, base[i], len[i], ro[i] ? 'read only' : 'read and write']))}\n\nWhich of the following statements is/are TRUE?`,
      msq: o,
      ap: 'Compare the offset with the length of the segment first, then check the access right. Only then add the base.',
      con: ['Segmentation', 'Protection'],
      st: [['Rule', 'An offset is valid when it is at least 0 and less than the length. A valid address is base plus offset.'], ['Check each address', o.map((x) => `- ${x[0].match(/\(.*?\)/)[0]}: ${x[2]}`).join('\n')], ['Conclude', `${count(o.filter((x) => x[1]).length, 'statement')} of the four ${o.filter((x) => x[1]).length === 1 ? 'is' : 'are'} true.`]],
      pit: ['The largest valid offset is the length minus 1.'],
    }
  }),
})

F({
  id: 'os-diskgeo', s: 'os', tp: 'files', m: 1, w: 1.4, tpl: 'os.disksched', tags: ['disk', 'transfer-rate', 'disk-capacity'], basis: ['cse-2018-cs-53', 'cse-2015-1-cs-30', 'cse-2014-1-cs-19'],
  gen(r) {
    const rpm = r.pick([5400, 6000, 7200, 7500, 10000, 12000, 15000])
    const rot = 60000 / rpm
    const spt = r.pick([100, 125, 200, 250, 256, 400, 500, 512])
    const sk = r.int(3, 12)
    const v = r.pick(['one', 'cap', 'run', 'rand', 'rate'])
    const T0 = ['Time for one rotation', `$\\frac{60000}{${rpm}} ${Number.isInteger(rot * 10) ? '=' : '\\approx'} ${fx(rot, 3)}$ ms`]
    if (v === 'cap') {
      const pl = r.int(2, 8); const tr = 2 ** r.int(10, 14); const sp = 2 ** r.int(6, 9); const by = r.pick([512, 1024, 4096])
      const B = 2 * pl * tr * sp * by
      const g = B / 2 ** 30
      const u = g >= 1 && Number.isInteger(g) ? 'GB' : 'MB'
      return {
        t: `A disk has ${pl} platters with two recording surfaces each. Each surface has ${tr} tracks, each track has ${sp} sectors and each sector stores ${by} bytes. The capacity of the disk, in ${u}, is ______. (1 MB = $2^{20}$ bytes, 1 GB = $2^{30}$ bytes)`,
        nat: u === 'GB' ? g : B / 2 ** 20, ap: 'Multiply surfaces, tracks per surface, sectors per track and bytes per sector. Powers of two make it quick.', con: ['Disk capacity'],
        st: [['Surfaces', `$2 \\times ${pl} = ${2 * pl}$`], ['Bytes', `$${2 * pl} \\times 2^{${lg(tr)}} \\times 2^{${lg(sp)}} \\times 2^{${lg(by)}} = ${2 * pl} \\times 2^{${lg(tr * sp * by)}}$`], [`In ${u}`, `Divide by $2^{${u === 'GB' ? 30 : 20}}$: the capacity is $= ${u === 'GB' ? g : B / 2 ** 20}$ ${u}.`]],
        pit: ['Both surfaces of a platter are used, so the number of surfaces is twice the number of platters.'],
      }
    }
    if (v === 'rate') {
      const by = r.pick([500, 1000, 2000, 4000]); const x = (spt * by) / (rot * 1000)
      return {
        t: `A disk rotates at ${rpm} revolutions per minute. Each track has ${spt} sectors of ${by} bytes. The rate at which data is read while the head stays on one track, in megabytes per second, is ______. (1 megabyte = $10^6$ bytes)`,
        nat: { v: x, dp: 2 }, ap: 'In one rotation the head reads exactly one full track.', con: ['Disk transfer rate'],
        st: [T0, ['Bytes in one track', `$${spt} \\times ${by} = ${spt * by}$ bytes`], ['Rate', `$${spt * by} \\times \\frac{${rpm}}{60} = ${fx((spt * by * rpm) / 60, 0)}$ bytes per second, which is about ${fx(x, 3)} megabytes per second.`]],
      }
    }
    const n = v === 'one' ? 1 : r.int(5, 40)
    const x = v === 'rand' ? n * (sk + rot / 2 + rot / spt) : sk + rot / 2 + (n * rot) / spt
    return {
      t: `A disk has an average seek time of ${sk} ms and rotates at ${rpm} revolutions per minute. Each track has ${spt} sectors. The average rotational latency is half the time of one rotation. The average time, in ms, to read ${n === 1 ? 'one randomly chosen sector' : v === 'rand' ? `${n} sectors that are at random places on the disk, one after the other,` : `${n} consecutive sectors of one track, at a random place on the disk,`} is ______.`,
      nat: { v: x, dp: 2 }, ap: 'Time = seek + rotational latency + transfer. Ask how many times each part is needed.', con: ['Disk access time'],
      st: [T0, ['Latency and transfer of one sector', `Latency: $${fx(rot, 3)}/2 \\approx ${fx(rot / 2, 3)}$ ms. Transfer: $${fx(rot, 3)}/${spt} \\approx ${fx(rot / spt, 4)}$ ms.`], ['Total', v === 'rand' ? `$${n} \\times (${sk} + ${fx(rot / 2, 3)} + ${fx(rot / spt, 4)}) \\approx ${fx(x, 3)}$ ms` : `$${sk} + ${fx(rot / 2, 3)} + ${n === 1 ? '' : `${n} \\times `}${fx(rot / spt, 4)} \\approx ${fx(x, 3)}$ ms`]],
      ...(n > 1 ? { pit: [v === 'rand' ? 'Every sector needs its own seek and its own rotational latency.' : 'The seek and the rotational latency are paid only once for consecutive sectors.'] } : {}),
    }
  },
})

/* ════════ Operating Systems, 2 marks ════════ */
F({
  id: 'os-sema-init', s: 'os', tp: 'sync', m: 2, lv: 3, w: 1.8, tpl: 'os.sema', tags: ['semaphores', 'counting-semaphore', 'interleaving'], basis: ['cse-2022-cs-9', 'cse-2024-2-cs-36', 'cse-2026-2-cs-41'],
  gen: (r) => until(() => {
    const n = r.pick([2, 3, 3, 3])
    const cs = n === 2 ? r.pick([[1, 2], [2, 1], [1, 3], [3, 1]]) : r.pick([[1, 2, 1], [2, 1, 1], [1, 1, 2], [1, 1, 1], [1, 3, 1], [3, 1, 1]])
    const L = r.shuffle(['A', 'B', 'C']).slice(0, n)
    // Thread i waits y[i] times on its semaphore, prints, and signals the next one x[i] times.
    const lcm = (a, b) => { let z = a; while (z % b) z += a; return z }
    const x = []; const y = []
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; const t = lcm(cs[i], cs[j]); x[i] = t / cs[i]; y[j] = t / cs[j] }
    const num = r.shuffle(range(1, n)) // names of the semaphores
    const th = r.shuffle(range(0, n - 1)) // order of the columns
    const prog_ = range(0, n - 1).map((i) => [...Array(y[i]).fill(['w', i]), ['p', L[i]], ...Array(x[i]).fill(['s', (i + 1) % n])])
    const k0 = r.int(0, n - 1)
    const unit = range(0, n - 1).map((d) => L[(k0 + d) % n].repeat(cs[(k0 + d) % n])).join('')
    // Explore every interleaving; stop at the first print that leaves the pattern, or at a deadlock.
    const judge = (init) => {
      const q = [[Array(n).fill(0), init, 0, '']]
      const seen = new Set()
      while (q.length) {
        const [pc, sem, at, out] = q.shift()
        const key = `${pc}|${sem}|${at}`
        if (seen.has(key)) continue
        seen.add(key)
        let mv = false
        for (let i = 0; i < n; i++) {
          const [o, z] = prog_[i][pc[i]]
          if (o === 'w' && !sem[z]) continue
          mv = true
          if (o === 'p' && z !== unit[at]) return { ok: false, bad: out + z }
          const p2 = pc.map((v, j) => (j === i ? (v + 1) % prog_[i].length : v))
          const s2 = o === 'p' ? sem : sem.map((v, j) => (j === z ? v + (o === 's' ? 1 : -1) : v))
          if (s2.some((v) => v > 12)) return { ok: false, bad: out }
          q.push([p2, s2, o === 'p' ? (at + 1) % unit.length : at, o === 'p' ? out + z : out])
        }
        if (!mv) return { ok: false, dead: out }
      }
      return { ok: true }
    }
    const vecs = []
    const mk = (v) => { if (v.length === n) return vecs.push(v); for (let a = 0; a <= 3; a++) mk([...v, a]) }
    mk([])
    const J = vecs.filter((v) => sum(v) > 0 && sum(v) <= 4).map((v) => [v, judge(v)])
    const good = J.filter((z) => z[1].ok)
    const bad = J.filter((z) => !z[1].ok && (z[1].bad || z[1].dead !== undefined))
    if (!good.length) return null
    const near = bad.filter((z) => sum(z[0]) <= 3)
    const one = r.bool(0.5) && near.length >= 3
    const nT = one ? 1 : Math.min(r.int(1, 2), good.length)
    if (near.length < 4 - nT) return null
    const o = [...r.sample(good, nT), ...r.sample(near, 4 - nT)]
    const ord = range(1, n).map((v) => num.indexOf(v))
    const say = (v) => ord.map((i, z) => `S${z + 1} = ${v[i]}`).join(', ')
    const S = (i) => `S${num[i]}`
    const why = ([, w]) => (w.ok ? `Only one print is possible at each point, and the pattern ${unit} repeats for ever.` : w.dead !== undefined ? `${w.dead ? `After ${w.dead} has been printed, all` : 'All'} the threads can be blocked at their wait operations, so the output stops.` : `The output can begin with ${w.bad}, which is not the required pattern.`)
    const col = (i) => `while (true) {\n${prog_[i].map(([a, z]) => `    ${a === 'w' ? `wait(${S(z)})` : a === 's' ? `signal(${S(z)})` : `print("${z}")`};`).join('\n')}\n}`
    const T = th.map((i, z) => `/* T${z + 1} */\n${col(i)}`).join('\n\n')
    const st = [['What each thread needs', range(0, n - 1).map((i) => `- The thread that prints ${L[i]} needs ${count(y[i], 'unit')} of ${S(i)} for one print, and then gives ${count(x[i], 'unit')} to ${S((i + 1) % n)}.`).join('\n')], ['Who must start', `The output must begin with ${unit[0]}. So ${S(k0)} needs at least ${count(y[k0], 'unit')} at the start, and no other thread may be able to print too early.`], ['Test each choice', o.map((z) => `- ${say(z[0])}: ${z[1].ok ? 'correct' : 'wrong'}. ${why(z)}`).join('\n')]]
    const stem = `${n === 2 ? 'Two' : 'Three'} threads run concurrently on one processor and may be switched at any time. They share the counting semaphores ${range(1, n).map((v) => `S${v}`).join(', ').replace(/, (S\d)$/, ' and $1')}. Each print is atomic.\n\n${code(T)}\n\nThe output must always be ${unit.repeat(3)}…, with ${unit} repeated for ever, for every possible order of execution. `
    const base = { ap: 'Treat the values of the semaphores as tokens. Find which thread can run with the initial tokens, and where the tokens go after each print.', con: ['Counting semaphores', 'Execution order'], st, ver: 'All reachable states were explored for each choice.', pit: [Math.max(...y) > 1 ? 'A wait operation that is written more than once needs one unit each time. With too few units the thread stops between two of its waits.' : 'It is not enough that the output can follow the pattern. No other order may be possible.'] }
    return one ? { t: `${stem}Which one of the following choices of initial values guarantees this?`, mcq: { c: [say(o[0][0]), why(o[0])], w: o.slice(1).map((z) => [say(z[0]), why(z)]) }, ...base } : { t: `${stem}Which of the following choices of initial values guarantee(s) this?`, msq: o.map((z) => [say(z[0]), z[1].ok, why(z)]), ...base }
  }),
})

const SYNC = [
  { what: 'The following code is used by readers and writers of a shared file. Initially readcount is 0, and the semaphores mutex and wrt are 1.', src: '/* reader */                   /* writer */\nwait(mutex);                   wait(wrt);\nreadcount++;                   /* write the file */\nif (readcount == 1)            signal(wrt);\n    wait(wrt);\nsignal(mutex);\n/* read the file */\nwait(mutex);\nreadcount--;\nif (readcount == 0)\n    signal(wrt);\nsignal(mutex);',
    idea: 'readcount is always protected by mutex. The first reader locks the file for the whole group of readers, and the last one unlocks it.', name: 'First readers-writers solution',
    q: [
      ['Several readers can read the file at the same time.', true, 'Only the first reader waits on wrt; the others just increase readcount.'],
      ['A writer can wait for ever if new readers keep arriving before the earlier ones leave.', true, 'readcount then never becomes 0, so wrt is never signalled.'],
      ['While a writer is writing, at most one reader is blocked on wrt; any other arriving readers are blocked on mutex.', true, 'The first reader waits on wrt while it holds mutex.'],
      ['The reader that executes signal(wrt) is always the reader that executed wait(wrt).', false, 'The last reader to leave signals, and it need not be the first one that came.'],
      ['A reader and a writer can access the file at the same time.', false, 'While readcount is positive, the readers hold wrt.'],
      ['If a writer is waiting while some readers are reading, a newly arriving reader has to wait until that writer has finished.', false, 'readcount is already positive, so the new reader does not touch wrt and starts to read.'],
      ['Two writers can write the file at the same time.', false, 'wrt is a semaphore with value 1, and every writer waits on it.'],
    ] },
  { what: 'The following code is used by readers and writers of a shared file. Initially readcount is 0, and the semaphores mutex and wrt are 1. The statements readcount++ and readcount-- are not atomic.', src: '/* reader */                   /* writer */\nwait(mutex);                   wait(wrt);\nreadcount++;                   /* write the file */\nif (readcount == 1)            signal(wrt);\n    wait(wrt);\nsignal(mutex);\n/* read the file */\nreadcount--;\nif (readcount == 0)\n    signal(wrt);',
    idea: 'The exit part of the reader changes and tests readcount without holding mutex, so updates can be lost and two readers can both see the value 0.', name: 'Unprotected exit section',
    q: [
      ['Two readers that leave together can both execute signal(wrt).', true, 'Both can decrease readcount before either of them tests it, and then both see 0.'],
      ['Two writers can write the file at the same time.', true, 'Two leaving readers can both signal wrt, which raises it to 2, and then two writers can pass wait(wrt).'],
      ['After all the readers have left, wrt can stay 0 for ever, so no writer can enter.', true, 'If two decrements read the same old value 2, readcount stays 1 and nobody signals wrt.'],
      ['A writer can write the file while a reader is still reading it.', true, 'A decrement can overwrite the increment of a new reader. readcount then becomes 0 and wrt is signalled while the new reader is reading.'],
      ['The code is correct, because only the increment of readcount needs protection.', false, 'The decrement and the test after it also use the shared variable readcount.'],
      ['If there is only one reader process in the system, mutual exclusion between it and the writers still holds.', true, 'With one reader there is no other process that changes readcount.'],
      ['Several readers can never read the file at the same time.', false, 'A second reader only increases readcount and goes on.'],
    ] },
  { what: 'The following code is used by readers and writers of a shared file. Initially readcount is 0, and the semaphores mutex and wrt are 1.', src: '/* reader */                   /* writer */\nwait(mutex);                   wait(wrt);\nreadcount++;                   /* write the file */\nsignal(mutex);                 signal(wrt);\nif (readcount == 1)\n    wait(wrt);\n/* read the file */\nwait(mutex);\nreadcount--;\nif (readcount == 0)\n    signal(wrt);\nsignal(mutex);',
    idea: 'The test of readcount and the wait on wrt are done after mutex has been released, so another reader can come in between.', name: 'Test outside the critical section',
    q: [
      ['A reader can read the file while a writer is writing it.', true, 'The first reader is blocked on wrt but has released mutex. A second reader makes readcount 2, skips the wait and reads.'],
      ['Two readers can both skip wait(wrt) even though no other reader is present.', true, 'Both can increase readcount before either of them tests it; then both see 2.'],
      ['Moving signal(mutex) to just after the if statement makes the entry section of the reader correct.', true, 'Then the first reader holds mutex until it has got wrt, and the others wait behind it.'],
      ['When a reader is blocked on wrt, every other arriving reader is blocked on mutex.', false, 'mutex was released before the wait on wrt, so other readers pass it.'],
      ['The code is correct, because every change of readcount is made while mutex is held.', false, 'The decision that depends on readcount is made after mutex has been released.'],
      ['The value of wrt can never be greater than 1.', false, 'If two readers both skip wait(wrt), the last one still executes signal(wrt) and raises it to 2.'],
      ['If there is only one reader process in the system, a reader and a writer never use the file together.', true, 'A single reader always sees readcount equal to 1 and waits on wrt.'],
    ] },
  { what: 'N threads (N ≥ 3) use the following code as a barrier: no thread may pass it before all N threads have reached it. Initially count is 0, the semaphore mutex is 1 and the semaphore gate is 0.', src: 'wait(mutex);\ncount++;\nif (count == N)\n    signal(gate);\nsignal(mutex);\nwait(gate);\nsignal(gate);\n/* after the barrier */',
    idea: 'The last thread to arrive opens the gate, and each thread that goes through opens it again for the next one.', name: 'Barrier with a turnstile',
    q: [
      ['When the barrier is used once, no thread passes it before all N threads have arrived.', true, 'gate stays 0 until count reaches N.'],
      ['When the barrier is used once, all N threads pass it in the end.', true, 'Each thread that passes signals gate again, so the next one can go.'],
      ['After all N threads have passed, the value of gate is 1.', true, 'There are N + 1 signals and N waits, which leaves 1.'],
      ['The same code can be used again in the next round of a loop without any change.', false, 'gate is still 1 and count is still N, so the threads would pass without waiting.'],
      ['If the last statement signal(gate) is removed, exactly one thread passes the barrier.', true, 'Only the single signal made by the last arriving thread is left.'],
      ['If wait(gate) is moved to just before signal(mutex), the barrier still works.', false, 'The first thread would block on gate while it holds mutex, so no other thread could increase count.'],
      ['The test count == N can be true for two different threads.', false, 'count is changed and tested while mutex is held, and it reaches N only once.'],
    ] },
  { what: 'N threads (N ≥ 3) use the following code as a barrier inside a loop: in every round, no thread may pass it before all N threads have reached it in that round. Initially count is 0, the semaphore mutex is 1 and the semaphore gate is 0.', src: 'wait(mutex);\ncount++;\nif (count == N) {\n    count = 0;\n    for (i = 0; i < N; i++)\n        signal(gate);\n}\nsignal(mutex);\nwait(gate);\n/* after the barrier */',
    idea: 'The last thread gives N permits, but a permit does not belong to a particular thread or a particular round.', name: 'Barrier that is used again',
    q: [
      ['In the first round, no thread passes the barrier before all N threads have reached it.', true, 'No permit exists before count reaches N for the first time.'],
      ['A fast thread can pass the barrier of the second round before all the threads have reached it in that round.', true, 'It can come back and take a permit of the first round that a slow thread has not taken yet.'],
      ['A fast thread can pass the barrier twice before some slow thread has passed it once.', true, 'It takes two of the N permits of the first round, and the slow thread is still before wait(gate).'],
      ['When the barrier is used for one round only, all N threads pass it.', true, 'There are exactly N permits for N waits.'],
      ['The code works correctly for any number of rounds, because count is set back to 0.', false, 'count is right, but permits that are left on gate can be taken in the wrong round.'],
      ['If the loop gave only N − 1 permits, all N threads would still pass the barrier in the first round.', false, 'Every thread, the last one too, executes wait(gate), so N permits are needed.'],
      ['The value of gate can be greater than 1.', true, 'The last thread can make all its signals before any other thread takes a permit.'],
    ] },
  { what: 'A producer and a consumer share a buffer with n places, where n ≥ 2. Initially the semaphore mutex is 1, empty is n and full is 0.', src: '/* producer */                 /* consumer */\nwhile (true) {                 while (true) {\n    /* make an item */             wait(full);\n    wait(mutex);                   wait(mutex);\n    wait(empty);                   /* take an item */\n    /* add the item */             signal(mutex);\n    signal(mutex);                 signal(empty);\n    signal(full);                  /* use the item */\n}                              }',
    idea: 'The producer takes mutex first and can then block on empty while it holds mutex.', name: 'Wrong order of wait operations',
    q: [
      ['A deadlock can occur when the buffer is full.', true, 'The producer holds mutex and waits for empty, and the consumer needs mutex to take an item.'],
      ['A deadlock can occur when the buffer is empty and the producer has not yet started to add an item.', false, 'The consumer waits on full without holding mutex, so the producer can go on.'],
      ['Exchanging wait(mutex) and wait(empty) in the producer removes the deadlock.', true, 'Then neither process holds mutex while it waits for a place or for an item.'],
      ['Exchanging signal(mutex) and signal(empty) in the consumer removes the deadlock.', false, 'A signal never blocks, so the order of the signals does not matter for this deadlock.'],
      ['The producer and the consumer can change the buffer at the same time.', false, 'Both change it only while they hold mutex.'],
      ['The number of items in the buffer can become greater than n.', false, 'The producer needs one unit of empty for every item it adds.'],
      ['Making the buffer larger removes the possibility of deadlock.', false, 'A larger buffer can also become full when the consumer is slow.'],
    ] },
]
F({
  id: 'os-sync-code', s: 'os', tp: 'sync', m: 2, lv: 3, w: 1.6, tpl: 'os.critsec', tags: ['semaphores', 'readers-writers', 'barrier', 'producer-consumer'], basis: ['cse-2006-cs-79', 'cse-2021-1-cs-46', 'cse-2024-2-cs-36', 'cse-2016-1-cs-50'],
  gen(r) {
    const V = r.pick(SYNC)
    const o = until(() => { const x = r.sample(V.q, 4); const z = x.filter((q) => q[1]).length; return z > 0 && z < 4 && x })
    return {
      t: `${V.what}\n\n${code(V.src)}\n\nWhich of the following statements is/are TRUE?`,
      msq: o,
      ap: 'Look for a process that can be stopped at the worst moment: just before a test, just after an update, or while it holds a semaphore. Then see what the others can do.',
      con: ['Semaphores', V.name],
      st: [['Main idea of the code', V.idea], ['Test each statement', o.map((x) => `- *${x[0].replace(/\.$/, '')}*: **${x[1] ? 'true' : 'false'}**. ${x[2]}`).join('\n')], ['Conclude', `${count(o.filter((x) => x[1]).length, 'statement')} of the four ${o.filter((x) => x[1]).length === 1 ? 'is' : 'are'} true.`]],
      pit: ['One order of execution that breaks a property is enough to show that the property does not hold.'],
    }
  },
})

F({
  id: 'os-dl-detect', s: 'os', tp: 'deadlock', m: 2, lv: 3, w: 1.8, tpl: 'os.dlfacts', tags: ['deadlock', 'resource-allocation', 'safe-state'], basis: ['cse-2018-cs-39', 'cse-2025-2-cs-38', 'cse-2022-cs-16'],
  gen: (r) => until(() => {
    const n = 5
    const R_ = ['X', 'Y', 'Z']
    const al = range(1, n).map(() => R_.map(() => r.int(0, 3)))
    const rq = range(1, n).map(() => R_.map(() => r.pick([0, 0, 1, 2, 3, 4])))
    const av = R_.map(() => r.int(0, 1))
    if (al.some((a) => !sum(a))) return null
    const red = (a0) => { let a = [...a0]; const done = []; const rows = []; for (;;) { const i = range(0, n - 1).find((j) => !done.includes(j) && rq[j].every((x, z) => x <= a[z])); if (i === undefined) break; const b = a.map((x, z) => x + al[i][z]); rows.push([`P${i + 1}`, `(${rq[i].join(', ')})`, `(${a.join(', ')})`, `(${b.join(', ')})`]); a = b; done.push(i) } return { done, rows, a, dead: range(0, n - 1).filter((j) => !done.includes(j)) } }
    const X = red(av)
    if (X.dead.length < 2 || X.done.length < 1) return null
    const ask = r.pick(['count', 'extra', 'msq', 'extra'])
    const T = `A system has ${n} processes and three resource types X, Y and Z. At some moment the allocation and the outstanding requests are as follows. The available units are (X, Y, Z) = (${av.join(', ')}).\n\n${tbl(['Process', 'Allocated (X, Y, Z)', 'Requested (X, Y, Z)'], range(0, n - 1).map((i) => [`P${i + 1}`, `(${al[i].join(', ')})`, `(${rq[i].join(', ')})`]))}\n\nA process whose request is granted finishes without further requests and releases everything it holds.`
    const s1 = ['Reduce the state', `Take any process whose request fits in the available units, let it finish, and add its allocation to the available units.\n\n${tbl(['Process', 'Request', 'Available before', 'Available after'], X.rows)}`]
    const why = X.dead.map((i) => { const z = range(0, 2).find((q) => rq[i][q] > X.a[q]); return `P${i + 1} needs ${rq[i][z]} of ${R_[z]} but only ${X.a[z]} can become available` }).join('; ')
    const s2 = ['Processes that are left', `${why}. So ${X.dead.map((i) => `P${i + 1}`).join(', ')} are deadlocked.`]
    const base = { ap: 'Run the detection algorithm: repeatedly finish a process whose current request can be met. The processes that can never be finished are deadlocked.', con: ['Deadlock detection', 'Several instances'] }
    if (ask === 'count') return { t: `${T} The number of processes that are deadlocked is ______.`, nat: X.dead.length, chk: () => n - Math.max(...perms(range(0, n - 1)).map((p) => { let a = av; let c = 0; for (const i of p) { if (!rq[i].every((x, z) => x <= a[z])) break; a = a.map((x, z) => x + al[i][z]); c++ } return c })), ...base, st: [s1, s2, ['Count', `$${n} - ${X.done.length} = ${X.dead.length}$ processes are deadlocked.`]], pit: ['Compare the request, not the allocation, with the available units.'] }
    if (ask === 'extra') {
      const z = r.int(0, 2)
      const e = range(1, 9).find((q) => !red(av.map((x, i) => (i === z ? x + q : x))).dead.length)
      if (!e || e < 2) return null
      const A2 = av.map((x, i) => (i === z ? x + e : x))
      const Y = red(A2)
      const less = red(av.map((x, i) => (i === z ? x + e - 1 : x)))
      return { t: `${T} The smallest number of additional units of ${R_[z]} that must be made available so that no process is deadlocked is ______.`, nat: e, chk: () => { const ok = (q) => perms(range(0, n - 1)).some((p) => { let a = av.map((x, i) => (i === z ? x + q : x)); return p.every((i) => { const f = rq[i].every((x, y) => x <= a[y]); a = a.map((x, y) => x + al[i][y]); return f }) }); let q = 0; while (!ok(q)) q++; return q }, ...base, st: [s1, s2, [`With ${e - 1} more unit${e > 2 ? 's' : ''} of ${R_[z]}`, `The reduction still stops, with ${less.dead.map((i) => `P${i + 1}`).join(', ')} left.`], [`With ${e} more units of ${R_[z]}`, `All the processes finish.\n\n${tbl(['Process', 'Request', 'Available before', 'Available after'], Y.rows)}`]], pit: ['Adding the whole shortage of every waiting process is too much: each process that finishes releases units for the others.'] }
    }
    const S = [...range(0, n - 1).map((i) => [`P${i + 1} is deadlocked.`, X.dead.includes(i), X.dead.includes(i) ? 'It can never be finished by the reduction.' : 'Its request can be met, at once or after other processes have finished.']), ['The system is not in a deadlock.', false, 'Some processes can never get what they request.'], [`If P${X.dead[0] + 1} is aborted and its units are released, no process is deadlocked any more.`, null, '']]
    const kill = X.dead[0]
    { let a = av.map((x, z) => x + al[kill][z]); const left = new Set(range(0, n - 1).filter((i) => i !== kill)); for (;;) { const i = [...left].find((j) => rq[j].every((x, z) => x <= a[z])); if (i === undefined) break; a = a.map((x, z) => x + al[i][z]); left.delete(i) } S.at(-1)[1] = !left.size; S.at(-1)[2] = left.size ? `Even with these units, ${[...left].map((i) => `P${i + 1}`).join(', ')} cannot get what ${left.size > 1 ? 'they request' : 'it requests'}.` : 'With these units, all the other processes can finish one after another.' }
    const o = [S.at(-1), ...r.sample(S.slice(0, -1), 3)]
    if (!o.some((x) => x[1])) return null
    return { t: `${T} Which of the following statements is/are TRUE?`, msq: o, ...base, st: [s1, s2, ['Test each statement', o.map((x) => `- ${x[0]} ${x[1] ? 'True' : 'False'}. ${x[2]}`).join('\n')]] }
  }),
})

const RRIO = { RR: 'round robin', FCFS: 'first come first served', PRIO: 'preemptive priority' }
function cpuIo(pol, J0, q) {
  // Unit steps. At each instant: I/O completions and arrivals enter first (by number), then a preempted process.
  const J = J0.map((j, i) => ({ ...j, i, left: j.c1, ph: 0, io: 0 }))
  let rd = []
  let cur = null
  let sl = 0
  const g = []
  for (let t = 0; t < 400; t++) {
    let pre = null
    if (cur) {
      if (!cur.left) { if (cur.ph === 0) { cur.ph = 1; cur.back = t + cur.io0 } else { cur.ph = 3; cur.end = t } cur = null } else if (pol === 'RR' && sl === q) { pre = cur; cur = null }
    }
    for (const j of J) if ((j.ph === 0 && j.a === t) || (j.ph === 1 && j.back === t)) { if (j.ph === 1) { j.ph = 2; j.left = j.c2 } rd.push(j) }
    if (pre) rd.push(pre)
    if (J.every((j) => j.ph === 3)) return { J, g, end: t }
    if (pol === 'PRIO') { const all = [...rd, ...(cur ? [cur] : [])].sort((x, y) => x.p - y.p); if (all[0] !== cur) { if (cur) rd.push(cur); cur = all[0] ?? null; rd = rd.filter((x) => x !== cur); sl = 0 } } else if (!cur && rd.length) { cur = rd.shift(); sl = 0 }
    const nm = cur?.n ?? 'idle'
    if (g.at(-1)?.n === nm && !(cur && sl === 0 && pol === 'RR')) g.at(-1).e = t + 1
    else g.push({ n: nm, s: t, e: t + 1 })
    if (cur) { cur.left--; sl++ }
  }
  return null
}
F({
  id: 'os-sched-io', s: 'os', tp: 'scheduling', m: 2, lv: 3, w: 2, tpl: 'os.schedcalc', tags: ['cpu-scheduling', 'round-robin', 'turnaround-time'], basis: ['cse-2025-1-cs-28', 'cse-2024-1-cs-46', 'cse-2026-1-cs-54'],
  gen: (r) => until(() => {
    const pol = r.pick(['RR', 'RR', 'FCFS', 'PRIO'])
    const q = r.int(2, 4)
    const pr = r.shuffle([1, 2, 3])
    const J0 = range(1, 3).map((i) => ({ n: `P${i}`, a: i === 1 ? 0 : r.int(0, 3), c1: r.int(2, 7), io0: r.int(3, 9), c2: r.int(1, 5), p: pr[i - 1] })).sort((x, y) => x.a - y.a).map((j, i) => ({ ...j, n: `P${i + 1}` }))
    const X = cpuIo(pol, J0, q)
    if (!X || X.g.length < 7) return null
    const idle = sum(X.g.filter((x) => x.n === 'idle').map((x) => x.e - x.s))
    const ask = r.pick(['tat', 'idle', 'end', 'tat'])
    if (ask === 'idle' && idle < 2) return null
    const w = X.J[r.int(0, 2)]
    const tat = X.J.map((j) => j.end - j.a)
    const busy = sum(J0.map((j) => j.c1 + j.c2))
    const v = ask === 'tat' ? sum(tat) / 3 : ask === 'idle' ? idle : w.end
    // The same schedule, built from events with whole slices.
    const alt = () => {
      let t = 0; let run = 0
      const S = J0.map((j) => ({ ...j, at: j.a, need: [j.c1, j.c2] })); const Q = []; const end = {}
      const enter = (upto, last) => { const e = S.filter((x) => x.at !== null && x.at <= upto).sort((x, y) => x.at - y.at || (x.n < y.n ? -1 : 1)); for (const x of e) { x.at = null; Q.push(x) } if (last) Q.push(last) }
      while (Object.keys(end).length < 3) {
        enter(t)
        if (!Q.length) { t = Math.min(...S.filter((x) => x.at !== null).map((x) => x.at)); continue }
        if (pol === 'PRIO') Q.sort((x, y) => x.p - y.p)
        const c = Q.shift()
        let d = c.need[0]
        if (pol === 'RR') d = Math.min(d, q)
        if (pol === 'PRIO') { const nx = S.filter((x) => x.at !== null && x.p < c.p).map((x) => x.at - t); d = Math.min(d, ...nx) }
        t += d; run += d; c.need[0] -= d
        if (c.need[0]) enter(t, c)
        else { c.need.shift(); if (c.need.length) c.at = t + c.io0; else end[c.n] = t }
      }
      return ask === 'tat' ? sum(J0.map((j) => end[j.n] - j.a)) / 3 : ask === 'idle' ? t - run : end[w.n]
    }
    return {
      t: `Three processes run on one CPU. Each of them needs a first CPU burst, then I/O, then a second CPU burst, and then it ends. All times are in milliseconds.\n\n${tbl(['Process', 'Arrival time', 'First CPU burst', 'I/O', 'Second CPU burst', ...(pol === 'PRIO' ? ['Priority'] : [])], J0.map((j) => [j.n, j.a, j.c1, j.io0, j.c2, ...(pol === 'PRIO' ? [j.p] : [])]))}\n\nThe scheduling policy is ${RRIO[pol]}${pol === 'RR' ? ` with a time quantum of ${q} ms` : pol === 'PRIO' ? ' (a smaller number means a higher priority)' : ''}. Every process has its own I/O device, so I/O operations never wait for each other. After its I/O a process enters the ready queue again.${pol === 'PRIO' ? '' : ` If several processes enter the ready queue at the same time, the one with the smaller number goes first${pol === 'RR' ? ', and a process whose quantum has just ended goes behind them' : ''}.`} Context switches take no time.\n\n${ask === 'tat' ? 'The average turnaround time, in milliseconds, is ______.' : ask === 'idle' ? 'The total time for which the CPU is idle before the last process ends, in milliseconds, is ______.' : `The time at which process ${w.n} ends is ______.`}`,
      nat: ask === 'tat' ? { v, dp: 2 } : v, chk: alt,
      ap: 'Draw the Gantt chart of the CPU. Next to it, write down for each process when its I/O ends, because that is when it is ready again.',
      con: ['Gantt chart', 'CPU and I/O bursts'],
      an: { kind: 'gantt', lanes: [{ label: 'CPU', bars: X.g.filter((x) => x.n !== 'idle').map((x) => ({ start: x.s, end: x.e, label: x.n })) }] },
      st: [['When each process does I/O', tbl(['Process', 'First burst ends', 'I/O ends'], X.J.map((j) => [j.n, j.back - j.io0, j.back]))], ['Gantt chart of the CPU', X.g.map((x) => `${x.n} [${x.s}–${x.e}]`).join(', ')], ask === 'tat' ? ['Average turnaround time', `${X.J.map((j, i) => `${j.n}: $${j.end} - ${j.a} = ${tat[i]}$`).join('; ')}. The average is $\\frac{${tat.join(' + ')}}{3} \\approx ${fx(v, 2)}$ ms.`] : ask === 'idle' ? ['Idle time', `The last process ends at ${X.end}, and the CPU bursts add up to $${J0.map((j) => j.c1 + j.c2).join(' + ')} = ${busy}$. The idle time is $${X.end} - ${busy} = ${idle}$ ms.`] : ['Answer', `The second burst of ${w.n} ends at **${w.end}**.`]],
      pit: ['The time for I/O is part of the turnaround time, but it does not use the CPU.'],
    }
  }),
})

/** Clock (second chance) replacement on a circle of f frames. */
function clock(ref, f) {
  const fr = []; const bit = []
  let hand = 0; let fl = 0; let zero = 0
  const rows = []
  for (const p of ref) {
    const i = fr.indexOf(p)
    let what = 'hit'
    if (i >= 0) bit[i] = 1
    else {
      fl++
      what = 'fault'
      if (fr.length < f) { fr.push(p); bit.push(1); hand = fr.length % f } else {
        while (bit[hand]) { bit[hand] = 0; zero++; hand = (hand + 1) % f }
        what = `fault, ${fr[hand]} replaced`
        fr[hand] = p; bit[hand] = 1; hand = (hand + 1) % f
      }
    }
    rows.push([p, range(0, f - 1).map((j) => (fr[j] === undefined ? '–' : `${fr[j]}(${bit[j]})`)).join(' '), hand + 1, what])
  }
  return { fr, fl, zero, rows }
}
F({
  id: 'os-clock', near: true, s: 'os', tp: 'virtual-memory', m: 2, w: 1.5, tpl: 'os.pagerepl', tags: ['page-replacement', 'fifo', 'page-fault'], basis: ['cse-2025-2-cs-37', 'cse-2025-1-cs-44', 'cse-2022-cs-54'],
  gen: (r) => until(() => {
    const f = r.pick([3, 3, 4])
    const ref = []
    const n = r.int(11, 14)
    while (ref.length < n) { const p = r.int(1, f + 3); if (p !== ref.at(-1)) ref.push(p) }
    const X = clock(ref, f)
    // Plain FIFO, to be sure that the reference bits matter.
    const q = []; let ff = 0
    for (const p of ref) if (!q.includes(p)) { ff++; q.push(p); if (q.length > f) q.shift() }
    if (X.fl === n || X.fl < f + 2 || [...q].sort().join() === [...X.fr].sort().join()) return null
    const ask = r.pick(['fl', 'end', 'zero', 'fl'])
    if (ask === 'zero' && X.zero < 4) return null
    const T = `A process has ${f} page frames, numbered 1 to ${f}, all empty at the start. Pages are replaced with the clock (second chance) algorithm. The frames form a circle, and a pointer shows the frame that is examined next.\n\n- The first ${f} page faults fill the frames 1 to ${f} in this order, and the pointer is then at frame 1.\n- The reference bit of a page is set to 1 when the page is loaded and whenever it is referenced.\n- When a page must be replaced, the frame at the pointer is examined. If its bit is 1, the bit is set to 0, and the pointer moves to the next frame. If its bit is 0, its page is replaced, and the pointer moves to the next frame.\n\nThe page references are\n\n${ref.join(', ')}`
    const st = [['Simulate', `The bit is written in brackets after each page.\n\n${tbl(['Reference', 'Frames after', 'Pointer after', 'Result'], X.rows)}`]]
    const base = { ap: 'Keep the frames in fixed places and move only the pointer. A hit sets the bit but does not move the pointer.', con: ['Clock algorithm', 'Reference bit'], pit: ['On a hit neither the pointer nor the order of the frames changes.'] }
    // The same algorithm as a queue: a page with bit 1 goes to the back.
    const alt = () => { let Q = []; let c = 0; let z = 0; for (const p of ref) { const e = Q.find((x) => x[0] === p); if (e) { e[1] = 1; continue } c++; if (Q.length === f) { while (Q[0][1]) { Q = [...Q.slice(1), [Q[0][0], 0]]; z++ } Q.shift() } Q.push([p, 1]) } return { c, z, s: Q.map((x) => x[0]).sort((a, b) => a - b).join(', ') } }
    if (ask === 'end') {
      const S = (a) => [...a].sort((x, y) => x - y).join(', ')
      const lru = [...new Set([...ref].reverse())].slice(0, f)
      const wr = [[S(q), 'These are the pages that FIFO would keep. The reference bits have been ignored.'], [S(lru), `These are the ${f} most recently used pages, which LRU would keep.`]]
      const o2 = until(() => { const c = S(r.sample(range(1, f + 3), f)); return c !== S(X.fr) && c !== wr[0][0] && c !== wr[1][0] && c.split(', ').includes(String(ref.at(-1))) && c })
      const o3 = until(() => { const c = S(r.sample(range(1, f + 3), f)); return c !== S(X.fr) && c !== wr[0][0] && c !== wr[1][0] && c !== o2 && c })
      const w = [...wr, [o2, 'The simulation shows a different page in one of the frames.'], [o3, 'The simulation shows a different page in one of the frames.']].filter((x) => x[0] !== S(X.fr))
      return { t: `${T}\n\nWhich one of the following is the set of pages in memory after the last reference?`, mcq: { c: [S(X.fr), 'These pages are in the frames at the end of the simulation.'], w }, chk: () => alt().s === S(X.fr), ...base, st: [...st, ['Read the last row', `The frames hold the pages ${S(X.fr)}.`]] }
    }
    const v = ask === 'fl' ? X.fl : X.zero
    return { t: `${T}\n\n${ask === 'fl' ? 'The number of page faults, with the first ones that fill the empty frames included, is ______.' : 'The total number of times that a reference bit is changed from 1 to 0 is ______.'}`, nat: v, chk: () => (ask === 'fl' ? alt().c : alt().z), ...base, st: [...st, ['Count', ask === 'fl' ? `$${n} - ${n - X.fl} = ${X.fl}$: of the ${n} references, ${n - X.fl} are hits.` : `Adding the bits cleared during each search gives a total of **${X.zero}**.`]] }
  }),
})

F({
  id: 'os-wset', near: true, s: 'os', tp: 'virtual-memory', m: 2, w: 1.2, tpl: 'os.pagerepl', tags: ['working-set', 'page-fault', 'thrashing'], basis: ['cse-2023-cs-47', 'cse-2022-cs-54', 'cse-2025-1-cs-44'],
  gen: (r) => until(() => {
    const n = r.int(11, 14)
    const D = r.int(3, 5)
    const m = r.int(4, 6)
    const ref = []
    while (ref.length < n) ref.push(r.bool(0.35) && ref.length > 1 ? ref.at(-2) : r.int(1, m))
    const W = ref.map((_, i) => [...new Set(ref.slice(Math.max(0, i - D + 1), i + 1))].sort((a, b) => a - b))
    const flt = ref.map((p, i) => i === 0 || !W[i - 1].includes(p))
    const fl = flt.filter(Boolean).length
    const ask = r.pick(['avg', 'fl', 'fl', 'peak'])
    const T = `The working set $W(t)$ of a process is the set of different pages used in its last ${D} memory references, up to and including reference number $t$. For $t < ${D}$ all the references made so far are used. A process makes the following page references, numbered from 1:\n\n${ref.join(', ')}\n\n`
    const big = Math.max(...W.map((x) => x.length))
    if (ask === 'peak' && (big < 3 || W.filter((x) => x.length === big).length < 2)) return null
    if (fl < m || fl === n) return null
    const st = [['Slide the window', tbl(['t', 'Page', 'W(t)', 'Size', ...(ask === 'fl' ? ['Page in W(t − 1)?'] : [])], ref.map((p, i) => [i + 1, p, `{${W[i].join(', ')}}`, W[i].length, ...(ask === 'fl' ? [flt[i] ? 'no: fault' : 'yes'] : [])]))]]
    const S = sum(W.map((x) => x.length))
    const base = { ap: `For each reference, look back at the last ${D} references and write down the different pages.`, con: ['Working set', 'Locality'] }
    if (ask === 'avg') return { t: `${T}The average size of the working set over all ${n} references is ______.`, nat: { v: S / n, dp: 2 }, chk: () => { let c = 0; for (let i = 0; i < n; i++) for (let p = 1; p <= m; p++) { const j = ref.lastIndexOf(p, i); if (j >= 0 && i - j < D) c++ } return c / n }, ...base, st: [...st, ['Average', `$\\frac{${W.map((x) => x.length).join(' + ')}}{${n}} = \\frac{${S}}{${n}} \\approx ${fx(S / n, 3)}$`]], pit: ['The size counts different pages; a page that is used twice in the window counts once.'] }
    if (ask === 'peak') return { t: `${T}The number of values of $t$ (from 1 to ${n}) for which the working set has its largest size is ______.`, nat: W.filter((x) => x.length === big).length, chk: () => { const c = ref.map((_, i) => range(1, m).filter((p) => { const j = ref.lastIndexOf(p, i); return j >= 0 && i - j < D }).length); return c.filter((x) => x === Math.max(...c)).length }, ...base, st: [...st, ['Largest size', `The largest size is ${big}. It is reached at $t = ${W.map((x, i) => (x.length === big ? i + 1 : 0)).filter(Boolean).join(', ')}$, that is **${W.filter((x) => x.length === big).length}** times.`]] }
    return { t: `${T}The operating system keeps exactly the pages of the working set in memory, so reference number $t$ causes a page fault if its page is not in $W(t - 1)$. The first reference is a page fault. The total number of page faults is ______.`, nat: fl, chk: () => ref.filter((p, i) => { const j = i ? ref.lastIndexOf(p, i - 1) : -1; return j < 0 || i - j > D }).length, ...base, st: [...st, ['Count', `$${n} - ${n - fl} = ${fl}$: there are ${n} references, and ${n - fl} of them find their page in memory.`]], sc: `A reference is a hit exactly when the same page was used at most ${D} references earlier.` }
  }),
})

F({
  id: 'os-emat-full', s: 'os', tp: 'virtual-memory', m: 2, lv: 3, w: 1.6, tpl: 'os.emat', tags: ['effective-access-time', 'tlb', 'page-fault', 'multilevel-paging'], basis: ['cse-2020-cs-53', 'cse-2018-cs-10', 'cse-2014-3-cs-33'],
  gen: (r) => until(() => {
    const t = r.pick([1, 2, 4, 5, 10]); const m = r.pick([50, 80, 100, 120, 150, 200]); const h = r.pick([80, 85, 90, 95, 96, 98])
    const L = r.pick([2, 2, 3])
    const S = r.pick([4, 5, 6, 8, 10]); const Wt = r.pick([4, 5, 6, 8, 10]); const d = r.pick([20, 25, 30, 40, 50, 60])
    const N = r.pick([50000, 100000, 200000, 250000, 500000])
    const cache = r.bool(0.5) ? { c: r.pick([2, 4, 5]), hc: r.pick([75, 80, 90, 95]) } : null
    const walk = ((100 - h) / 100) * L * m
    const data = cache ? cache.c + ((100 - cache.hc) / 100) * m : m
    const base0 = t + walk + data
    const svc = S + (d / 100) * Wt
    const pf = (svc * 1e6) / N
    const e = base0 + pf
    const num = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    const ask = r.pick(['emat', 'emat', 'freq'])
    const T = `A system uses ${L === 2 ? 'two' : 'three'}-level paging. The page tables are always in main memory and are never cached. A TLB lookup takes ${t} ns, the TLB hit ratio is ${h}%, and one main memory access takes ${m} ns. ${cache ? `Once the physical address is known, the data is looked up in a physically addressed cache, which takes ${cache.c} ns. The cache hit ratio is ${cache.hc}%, and on a miss one main memory access is made in addition.` : 'There is no data cache.'}`
    const steps = [['Address translation', `$${t} + ${fx(1 - h / 100)} \\times ${L} \\times ${m} = ${fx(t + walk, 3)}$ ns`], ['Access to the data', cache ? `$${cache.c} + ${fx(1 - cache.hc / 100)} \\times ${m} = ${fx(data, 3)}$ ns` : `One main memory access: ${m} ns.`]]
    const F1 = `Servicing a page fault takes ${S} ms if the page that is replaced has not been modified, and ${Wt} ms more if it has been modified. In ${d}% of the page faults the replaced page has been modified.`
    const sv = ['Average time for one page fault', `$${S} + ${fx(d / 100)} \\times ${Wt} = ${fx(svc, 3)}$ ms $= ${fx(svc * 1e6, 0)}$ ns`]
    const con = ['Effective access time', 'Page-fault service time']
    const pit = ['A TLB miss does not mean a page fault. It only adds the accesses to the page tables.']
    if (ask === 'emat') return {
      t: `${T} ${F1} On average there is one page fault in every ${num(N)} memory references, and its service time is added to the normal time of that reference. The average time for one memory reference, in ns, is ______.`,
      nat: { v: e, dp: 2 }, chk: () => { let z = 0; for (const [p, x] of [[h / 100, 0], [1 - h / 100, L * m]]) for (const [q, y] of cache ? [[cache.hc / 100, cache.c], [1 - cache.hc / 100, cache.c + m]] : [[1, m]]) z += p * q * (t + x + y); return z + (1 / N) * ((1 - d / 100) * S + (d / 100) * (S + Wt)) * 1e6 },
      ap: 'Add the average cost of each part: translation, access to the data, and page faults. Bring everything to nanoseconds first.', con, pit,
      st: [...steps, sv, ['Add everything', `$${fx(t + walk, 3)} + ${fx(data, 3)} + \\frac{${fx(svc * 1e6, 0)}}{${N}} = ${fx(e, 3)}$ ns`]],
    }
    const extra = r.pick([5, 10, 20, 25, 40, 50])
    const need = (svc * 1e6) / extra
    if (!Number.isInteger(Number(need.toFixed(6))) || !Number.isInteger(Number((base0 * 100).toFixed(6)))) return null
    const lim = Number((base0 + extra).toFixed(4))
    return {
      t: `${T} ${F1} The service time of a page fault is added to the normal time of that reference. The average time for one memory reference must not be more than ${lim} ns. On average, one page fault is then allowed in every $N$ memory references. The smallest possible value of $N$ is ______.`,
      nat: Math.round(need), chk: () => Math.round((((1 - d / 100) * S + (d / 100) * (S + Wt)) * 1e6) / (lim - (t + (1 - h / 100) * L * m + (cache ? cache.c + (1 - cache.hc / 100) * m : m)))),
      ap: 'Find the average time without page faults. What is left up to the limit may be spent on page faults.', con, pit,
      st: [...steps, sv, ['Time left for page faults', `$${lim} - ${fx(base0, 3)} = ${extra}$ ns for each reference`], ['Solve', `$\\frac{${fx(svc * 1e6, 0)}}{N} \\le ${extra}$, so $N \\ge ${fx(need, 0)}$. The smallest value is $= ${fx(need, 0)}$.`]],
    }
  }),
})

F({
  id: 'os-diskpath', s: 'os', tp: 'files', m: 2, lv: 3, w: 1.6, tpl: 'os.inode', tags: ['inode', 'directory', 'disk-io', 'indirect-blocks'], basis: ['cse-2019-cs-42', 'cse-2014-2-cs-20', 'cse-2012-cs-41'],
  gen: (r) => until(() => {
    const depth = r.int(1, 3)
    const D = r.sample(['home', 'exam', 'notes', 'cs', 'data', 'work', 'os', 'lab'], depth)
    const file = r.pick(['marks', 'plan', 'log', 'paper', 'result'])
    const path = `/${[...D, file].join('/')}`
    const blk = range(0, depth).map(() => r.int(1, 4)) // which data block of the directory has the entry
    const names = ['the root directory', ...D.map((x, i) => `/${D.slice(0, i + 1).join('/')}`)]
    const nd = r.pick([8, 10, 12]); const bs = r.pick([1, 2, 4]); const a = r.pick([4, 8]); const per = (bs * 1024) / a
    const form = r.pick(['whole', 'byte', 'byte', 'whole'])
    const rootIn = r.bool(0.6)
    const log = []
    if (!rootIn) log.push(['i-node of the root directory', 1])
    names.forEach((x, i) => { log.push([`data blocks of ${x}, up to the entry for ${i < depth ? D[i] : file}`, blk[i]]); log.push([`i-node of ${i < depth ? names[i + 1] : `the file ${file}`}`, 1]) })
    let ask; let more; let idx = 0; let data = 1; let expl
    if (form === 'whole') {
      const n = r.pick([r.int(2, nd), nd + r.int(3, 60), nd + r.int(3, 60), nd + per + r.int(5, 3 * per)])
      if (n > 1200) return null
      idx = n <= nd ? 0 : n <= nd + per ? 1 : 2 + Math.ceil((n - nd - per) / per); data = n
      more = `The file has ${n} data blocks. The file is opened and all of it is read once.`
      expl = n <= nd ? `The ${n} blocks are all reached by direct addresses.` : `${n - nd} blocks are beyond the ${nd} direct ones${n > nd + per ? `. The single indirect block covers ${per} of them. The other ${n - nd - per} need the double indirect block and $\\lceil ${n - nd - per}/${per} \\rceil = ${idx - 2}$ blocks below it` : ', and the single indirect block covers them'}. Address blocks: ${idx}.`
    } else {
      const b = r.pick([r.int(0, nd - 1), nd + r.int(0, per - 1), nd + per + r.int(0, per * 20)])
      const off = b * bs * 1024 + r.int(0, bs * 1024 - 1)
      idx = b < nd ? 0 : b < nd + per ? 1 : 2
      more = `The file is large enough. The file is opened, and the single byte at offset ${off} (the first byte has offset 0) is read.`
      expl = `The byte is in logical block $\\lfloor ${off}/${bs * 1024} \\rfloor = ${b}$. Direct addresses cover the blocks 0 to ${nd - 1} and the single indirect block covers ${nd} to ${nd + per - 1}, so ${['no address block', 'the single indirect block', 'the double indirect block and one block below it'][idx]} must be read.`
    }
    if (idx) log.push(['address (indirect) blocks', idx])
    log.push([form === 'whole' ? 'data blocks of the file' : 'data block with the byte', data])
    const v = sum(log.map((x) => x[1]))
    const ORDI = ['', 'first', 'second', 'third', 'fourth']
    ask = `The number of disk blocks that are read is ______.`
    return {
      t: `In a UNIX-like file system, a disk block has ${bs} KB (1 KB = 1024 bytes) and a block address takes ${a} bytes. An i-node has ${nd} direct block addresses, one single indirect and one double indirect block address. The i-node of the root directory is ${rootIn ? 'already in memory' : 'at a known place on the disk'}, and nothing else is in memory. Each i-node is in a disk block of its own. The data blocks of a directory are reached by direct addresses and are read one after another until the entry is found:\n\n${names.map((x, i) => `- in ${x}, the entry for ${i < depth ? D[i] : file} is in the ${ORDI[blk[i]]} data block`).join('\n')}\n\n${more.replace('The file', `The file ${path}`)} A block that has been read stays in memory. ${ask}`,
      nat: v,
      chk: () => {
        // Walk again and collect the names of the blocks that are touched.
        const S = new Set(rootIn ? [] : ['i0'])
        for (let i = 0; i <= depth; i++) { for (let j = 0; j < blk[i]; j++) S.add(`d${i}.${j}`); S.add(`i${i + 1}`) }
        const touch = (b) => { S.add(`f${b}`); if (b >= nd + per) { S.add('dbl'); S.add(`dbl.${Math.floor((b - nd - per) / per)}`) } else if (b >= nd) S.add('single') }
        if (form === 'whole') for (let b = 0; b < data; b++) touch(b)
        else touch(Math.floor(Number(/offset (\d+)/.exec(more)[1]) / (bs * 1024)))
        return S.size
      },
      ap: 'For every part of the path, the directory gives the number of an i-node, and the i-node gives the data blocks of the next directory or of the file.',
      con: ['Path name lookup', 'i-node', 'Indirect blocks'],
      st: [['Addresses in one block', `$${bs * 1024}/${a} = ${per}$`], ['Find the data blocks of the file', expl], ['List the reads', tbl(['What is read', 'Blocks'], log)], ['Total', `$${log.map((x) => x[1]).join(' + ')} = ${v}$`]],
      pit: ['The i-node of the file itself must be read as well: a directory entry has only the name and the i-node number.'],
    }
  }),
})

F({
  id: 'os-buddy', near: true, s: 'os', tp: 'memory-mgmt', m: 2, lv: 3, w: 1.2, tpl: 'os.contig', tags: ['contiguous-allocation', 'fragmentation', 'internal-fragmentation'], basis: ['cse-2026-2-cs-45', 'cse-2020-cs-11', 'cse-2015-2-cs-30'],
  gen: (r) => until(() => {
    const M = r.pick([256, 512, 1024])
    let free = [[0, M]]
    const used = {}
    const ops = []
    const rows = []
    const show = () => free.map(([a, z]) => `${a}–${a + z - 1}`).join(', ') || 'none'
    const names = [...'ABCDEFG']
    let z = 0
    const N = r.int(6, 8)
    for (let i = 0; i < N; i++) {
      const live = Object.keys(used)
      if (i >= 3 && live.length > 1 && r.bool(0.45) && i < N - 1) {
        const x = r.pick(live)
        let [a, s] = used[x]
        delete used[x]
        const joined = []
        for (;;) { const b = a ^ s; const j = free.findIndex((f) => f[0] === b && f[1] === s); if (j < 0) break; free.splice(j, 1); a = Math.min(a, b); s *= 2; joined.push(s) }
        free.push([a, s]); free.sort((p, q) => p[0] - q[0])
        ops.push(`release ${x}`); rows.push([`release ${x}`, joined.length ? `joined with its buddy, giving ${joined.join(' KB, then ')} KB at ${a}` : 'its buddy is not free', show()])
      } else {
        const x = names[z++]
        if (!x) return null
        const q = r.int(Math.floor(M / 40), Math.floor(M / 3.2))
        const s = 2 ** Math.ceil(Math.log2(q))
        const c = free.filter((f) => f[1] >= s).sort((p, w) => p[1] - w[1] || p[0] - w[0])[0]
        if (!c) return null
        free = free.filter((f) => f !== c)
        let y = c[1]
        const sp = []
        while (y > s) { y /= 2; free.push([c[0] + y, y]); sp.push(y) }
        free.sort((p, w) => p[0] - w[0])
        used[x] = [c[0], s, q]
        ops.push(`${x} requests ${q} KB`); rows.push([`${x}: ${q} KB`, `${s} KB block at ${c[0]}${sp.length ? ` (a ${c[1]} KB block is split)` : ''}`, show()])
      }
    }
    if (ops.filter((x) => /release/.test(x)).length < 1 || !rows.some((x) => /joined/.test(x[1]))) return null
    const big = Math.max(...free.map((f) => f[1]), 0)
    const tot = sum(free.map((f) => f[1]))
    const lost = sum(Object.values(used).map((u) => u[1] - u[2]))
    const last = ops.at(-1)[0]
    const ask = r.pick(['addr', 'big', 'lost', 'num'])
    if ((ask === 'big' && (big === tot || !big)) || (ask === 'num' && free.length < 3)) return null
    const V = { addr: used[last][0], big, lost, num: free.length }[ask]
    // Free blocks are the largest aligned pieces that contain no used block.
    const alt = () => { const o = []; const go = (a, s) => { const U = Object.values(used); if (U.some((u) => u[0] <= a && u[0] + u[1] >= a + s)) return; if (!U.some((u) => u[0] >= a && u[0] < a + s)) return void o.push(s); go(a, s / 2); go(a + s / 2, s / 2) }; go(0, M); return o }
    return {
      t: `A memory of ${M} KB, with addresses 0 to ${M - 1} in KB, is managed with the buddy system and is completely free at the start. A request gets a block whose size is the smallest power of 2 (in KB) that is large enough. It is taken from the smallest free block that is large enough, and from the one with the lowest address if there are several. A larger block is split into two equal halves again and again, and the lower half is used each time. When a block is released, it is joined with its buddy as long as the buddy is free.\n\nThe following operations take place in this order: ${ops.join('; ')}.\n\n${{ addr: `The starting address, in KB, of the block given to ${last} is ______.`, big: 'After these operations, the size of the largest free block, in KB, is ______.', lost: 'After these operations, the total internal fragmentation (space inside the allocated blocks that was not requested), in KB, is ______.', num: 'After these operations, the number of separate free blocks kept by the buddy system is ______.' }[ask]}`,
      nat: V, chk: () => { const o = alt(); if (o.length !== free.length || sum(o) + sum(Object.values(used).map((u) => u[1])) !== M) return -1; return ask === 'big' ? Math.max(...o) : ask === 'num' ? o.length : ask === 'lost' ? M - tot - sum(Object.values(used).map((u) => u[2])) : used[last][0] % used[last][1] ? -1 : V },
      ap: 'Round each request up to a power of 2. Keep the list of free blocks after every operation, with splits and joins.',
      con: ['Buddy system', { addr: 'Splitting blocks', big: 'External fragmentation', lost: 'Internal fragmentation', num: 'Joining buddies' }[ask]],
      st: [['Follow the operations', tbl(['Operation', 'What happens', 'Free blocks after it (KB)'], rows)], ['Answer', { addr: `The block of ${last} starts at **${V}**.`, big: `The free blocks have sizes ${free.map((f) => f[1]).join(', ')} KB. The largest one has **${big}** KB, although ${tot} KB are free in all.`, lost: `${Object.entries(used).map(([x, u]) => `${x}: $${u[1]} - ${u[2]} = ${u[1] - u[2]}$`).join('; ')}. The sum is $${Object.values(used).map((u) => u[1] - u[2]).join(' + ')} = ${lost}$ KB.`, num: `The free blocks are ${show()}: **${free.length}** blocks. Neighbouring free blocks that are not buddies are not joined.` }[ask]]],
      pit: ['Two neighbouring free blocks of the same size are buddies only if they come from the same split.'],
    }
  }),
})

/* ════════ Algorithms, 2 marks ════════ */
const byName = (a, b) => (a < b ? -1 : 1)
F({
  id: 'algo-dfs-times', s: 'algo', tp: 'graph-traversal', m: 2, lv: 3, w: 2, tpl: 'algo.bfsdfsrun', tags: ['dfs', 'dfs-tree', 'edge-classification', 'back-edge'], basis: ['cse-2024-1-cs-50', 'cse-2025-2-cs-49', 'cse-2023-cs-46'],
  gen: (r) => until(() => {
    const V = [...r.pick(['ABCDEFG', 'PQRSTUV', 'KLMNOPQ'])].slice(0, r.pick([6, 7]))
    const E = []
    const M = V.length + r.int(3, 4)
    for (let i = 0; i < 200 && E.length < M; i++) { const [a, b] = r.sample(V, 2); if (!E.some((e) => e.join('') === a + b || e.join('') === b + a)) E.push([a, b]) }
    if (V.some((v) => !E.some((e) => e.includes(v)))) return null
    const adj = Object.fromEntries(V.map((v) => [v, E.filter((e) => e[0] === v).map((e) => e[1]).sort()]))
    const d = {}; const f = {}; const par = {}; let t = 0
    const go = (v) => { d[v] = ++t; for (const w of adj[v]) if (!d[w]) { par[w] = v; go(w) } f[v] = ++t }
    for (const v of V) if (!d[v]) go(v)
    const kind = ([a, b]) => (par[b] === a ? 'tree' : d[b] < d[a] && f[a] < f[b] ? 'back' : d[a] < d[b] && f[b] < f[a] ? 'forward' : 'cross')
    const K = E.map((e) => [...e, kind(e)]).sort((x, y) => byName(x[0] + x[1], y[0] + y[1]))
    const N = (z) => K.filter((e) => e[2] === z).length
    if (new Set(K.map((e) => e[2])).size < 3) return null
    // Edge kinds again, from the colour of the end vertex when the edge is explored.
    const alt = () => { const c = {}; const D = {}; let T = 0; const o = { tree: 0, back: 0, forward: 0, cross: 0 }; const st = []; for (const s0 of V) { if (c[s0]) continue; st.push([s0, 0]); c[s0] = 1; D[s0] = T++; while (st.length) { const top = st.at(-1); const w = adj[top[0]][top[1]++]; if (w === undefined) { c[top[0]] = 2; st.pop(); continue } if (!c[w]) { o.tree++; c[w] = 1; D[w] = T++; st.push([w, 0]) } else if (c[w] === 1) o.back++; else o[D[w] > D[top[0]] ? 'forward' : 'cross']++ } } return o }
    const ask = r.pick(['msq', 'msq', 'count', 'time'])
    const T = `Depth first search is run on the directed graph shown in the figure. Whenever there is a choice, the vertices are taken in alphabetical order, both for starting a new tree and for exploring the edges out of a vertex. A clock starts at 1. Each vertex gets a discovery time when it is first visited and a finishing time when all its edges have been explored, and the clock increases by 1 after each of these events.`
    const fig = graphFig(circlePts(V, { r: 112 }), E, { directed: true, title: `Directed graph with edges ${E.map((e) => e.join('→')).sort().join(', ')}` })
    const st = [['Run the search', `Trees start at ${V.filter((v) => !par[v]).join(', ')}.\n\n${tbl(['Vertex', 'Found from', 'Discovery', 'Finish'], [...V].sort((a, b) => d[a] - d[b]).map((v) => [v, par[v] ?? 'start', d[v], f[v]]))}`], ['Classify the edges', `${tbl(['Edge', 'Type'], K.map((e) => [`${e[0]} → ${e[1]}`, e[2]]))}\n\nBack: to an ancestor. Forward: to a descendant that was already visited. Cross: to a vertex that was already finished and is not a descendant.`]]
    const base = { fig, ap: 'Write the discovery and finishing times during the search. The intervals [discovery, finish] tell the type of each edge.', con: ['Depth first search', 'Edge types'] }
    if (ask === 'count') { const z = r.pick(['back', 'forward', 'cross'].filter((x) => N(x) > 0)); const two = r.bool(0.4) && N('forward') + N('cross') > 1; const v = two ? N('forward') + N('cross') : N(z); return { t: `${T}\n\nThe number of ${two ? 'edges that are forward edges or cross edges' : `${z} edges`} is ______.`, nat: v, chk: () => (two ? alt().forward + alt().cross : alt()[z]), ...base, st: [...st, ['Count', `There are ${N('tree')} tree, ${N('back')} back, ${N('forward')} forward and ${N('cross')} cross edges. The answer is **${v}**.`]] } }
    if (ask === 'time') { const v = r.pick(V.filter((x) => f[x] - d[x] > 2)); const w = r.pick(V.filter((x) => x !== v)); return { t: `${T}\n\nThe finishing time of ${v} plus the discovery time of ${w} is ______.`, nat: f[v] + d[w], chk: () => { const nd = V.filter((x) => d[x] > d[v] && f[x] < f[v]).length; const fin = V.filter((x) => f[x] < d[w]).length; const dis = V.filter((x) => d[x] < d[w]).length; return d[v] + 2 * nd + 1 + fin + dis + 1 }, ...base, st: [st[0], ['Add', `$${f[v]} + ${d[w]} = ${f[v] + d[w]}$`]], pit: ['The clock also moves at every finish, so the times go up to twice the number of vertices.'] } }
    const S = []
    for (const e of r.sample(K, 3)) { const c = r.bool() ? e[2] : r.pick(['back', 'forward', 'cross', 'tree'].filter((x) => x !== e[2])); S.push([`The edge ${e[0]} → ${e[1]} is a ${c} edge.`, c === e[2], `It is a ${e[2]} edge: [${d[e[1]]}, ${f[e[1]]}] ${{ tree: `was opened from ${e[0]}`, back: `contains [${d[e[0]]}, ${f[e[0]]}]`, forward: `lies inside [${d[e[0]]}, ${f[e[0]]}] but ${e[1]} was found by another edge`, cross: `ends before [${d[e[0]]}, ${f[e[0]]}] starts` }[e[2]]}.`]) }
    const v = r.pick(V); const off = r.pick([0, 0, 1, -1])
    if (f[v] + off > 2 * V.length || f[v] + off < 2) return null
    S.push([`The finishing time of ${v} is ${f[v] + off}.`, !off, `${v} is discovered at ${d[v]} and finished at ${f[v]}.`])
    const o = r.shuffle(S)
    if (!o.some((x) => x[1])) return null
    return { t: `${T}\n\nWhich of the following statements is/are TRUE?`, msq: o, chk: () => { const q = alt(); return ['tree', 'back', 'forward', 'cross'].every((z) => q[z] === N(z)) }, ...base, st: [...st, ['Test each statement', o.map((x) => `- ${x[0]} ${x[1] ? 'True' : 'False'}. ${x[2]}`).join('\n')]] }
  }),
})

F({
  id: 'algo-artic', s: 'algo', tp: 'graph-traversal', m: 2, lv: 3, w: 1.4, tpl: 'algo.bfsdfsprop', tags: ['dfs', 'biconnected-components', 'connected-components'], basis: ['cse-2021-1-cs-41', 'cse-2025-1-cs-33', 'cse-2024-1-cs-35'],
  gen: (r) => until(() => {
    // Blocks glued at shared vertices: cycles and single edges.
    const V = [...r.pick(['ABCDEFGH', 'PQRSTUVW', 'KLMNOPQR', 'STUVWXYZ', '12345678'])]
    const p = r.shuffle(V)
    const E = []
    const on = [p.pop()]
    while (p.length) {
      const a = r.pick(on)
      const c = Math.min(r.pick([1, 1, 2, 3]), p.length)
      const nw = range(1, c).map(() => p.pop())
      const ring = [a, ...nw]
      for (let i = 1; i < ring.length; i++) E.push([ring[i - 1], ring[i]])
      if (c > 1) E.push([ring.at(-1), a])
      if (c === 3 && r.bool()) E.push([ring[0], ring[2]])
      on.push(...nw)
    }
    const adj = Object.fromEntries(V.map((v) => [v, E.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])).sort()]))
    const d = {}; const low = {}; const par = {}; let t = 0
    const go = (v) => { d[v] = low[v] = ++t; for (const w of adj[v]) if (!d[w]) { par[w] = v; go(w); low[v] = Math.min(low[v], low[w]) } else if (w !== par[v]) low[v] = Math.min(low[v], d[w]) }
    go(V[0])
    const ch = (v) => V.filter((w) => par[w] === v)
    const art = V.filter((v) => (par[v] ? ch(v).some((w) => low[w] >= d[v]) : ch(v).length > 1))
    const br = V.filter((w) => par[w] && low[w] > d[par[w]]).map((w) => [par[w], w].sort().join('–'))
    const comps = (Vs, Es) => { const L = Object.fromEntries(Vs.map((v) => [v, v])); const fd = (x) => (L[x] === x ? x : fd(L[x])); for (const [a, b] of Es) L[fd(a)] = fd(b); return new Set(Vs.map(fd)).size }
    const artB = V.filter((v) => comps(V.filter((x) => x !== v), E.filter((e) => !e.includes(v))) > 1)
    const brB = E.filter((e) => comps(V, E.filter((x) => x !== e)) > 1)
    if (art.length < 2 || br.length < 1 || br.length > 5 || E.length < 9) return null
    const ask = r.pick(['art', 'both', 'msq', 'pairs', 'pairs'])
    const T = 'Consider the undirected connected graph shown in the figure. A cut vertex is a vertex whose removal, together with its edges, makes the graph disconnected. A bridge is an edge whose removal makes the graph disconnected.'
    const base = {
      fig: graphFig(circlePts(V, { r: 112 }), E, { title: `Undirected graph with edges ${E.map((e) => [...e].sort().join('–')).sort().join(', ')}` }),
      ap: `Run one depth first search from ${V[0]} and compute low(v), the smallest discovery time that can be reached from the subtree of v with at most one back edge.`, con: ['Cut vertices', 'Bridges', 'DFS low values'],
    }
    const st = [[`Depth first search from ${V[0]}`, `Neighbours are taken in increasing order of their names.\n\n${tbl(['Vertex', 'Parent', 'Discovery', 'low'], [...V].sort((a, b) => d[a] - d[b]).map((v) => [v, par[v] ?? '–', d[v], low[v]]))}`], ['Cut vertices', `The root ${V[0]} is a cut vertex if it has at least two children in the tree. Any other vertex u is one if it has a child w with low(w) at least the discovery time of u. This gives ${art.join(', ')}.`], ['Bridges', `The tree edge from u to a child w is a bridge if low(w) is greater than the discovery time of u. This gives ${br.join(', ')}.`]]
    const ok = () => artB.join() === art.join() && brB.length === br.length
    if (ask === 'msq') {
      const cand = [...r.sample(V, 3).map((v) => { const c = comps(V.filter((x) => x !== v), E.filter((e) => !e.includes(v))); return r.bool() ? [`${v} is a cut vertex.`, art.includes(v), art.includes(v) ? `Without ${v} the graph falls into ${c} parts.` : `Without ${v} the other vertices are still connected.`] : [`The removal of ${v} leaves exactly ${c > 1 || r.bool() ? c : 2} connected component${(c > 1 ? c : 2) > 1 ? 's' : ''}.`, null, c, v] }), ...r.sample(E, 2).map((e) => { const b = brB.includes(e); const n = [...e].sort().join('–'); return [`The edge ${n} is a bridge.`, b, b ? 'It lies on no cycle.' : 'It lies on a cycle, so its two ends stay connected without it.'] })]
      for (const c of cand) if (c[1] === null) { const say = r.int(1, 3); c[0] = `The removal of ${c[3]} leaves exactly ${count(say, 'connected component')}.`; c[1] = say === c[2]; c[2] = `The removal of ${c[3]} leaves ${count(c[2], 'connected component')}.`; c.length = 3 }
      const o = r.sample(cand, 4)
      if (!o.some((x) => x[1])) return null
      return { t: `${T} Which of the following statements is/are TRUE?`, msq: o, chk: ok, ...base, st: [...st, ['Test each statement', o.map((x) => `- ${x[0]} ${x[1] ? 'True' : 'False'}. ${x[2]}`).join('\n')]] }
    }
    if (ask === 'pairs') {
      const x = r.pick(art)
      const Vs = V.filter((y) => y !== x)
      const nx = (y) => adj[y].filter((z) => z !== x)
      const left = new Set(Vs); const parts = []
      while (left.size) { const q = [[...left][0]]; left.delete(q[0]); for (let i = 0; i < q.length; i++) for (const z of nx(q[i])) if (left.delete(z)) q.push(z); parts.push(q.sort()) }
      const sz = parts.map((y) => y.length)
      const same = sum(sz.map((y) => C(y, 2)))
      const ans = C(7, 2) - same
      return { t: `Consider the undirected connected graph shown in the figure. The vertex ${x} is removed together with its edges. The number of unordered pairs of the remaining vertices that are then not connected by any path is ______.`, nat: ans, chk: () => { let c = 0; for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) { const seen = new Set([Vs[i]]); for (const y of seen) nx(y).forEach((z) => seen.add(z)); if (!seen.has(Vs[j])) c++ } return c }, fig: base.fig, ap: `Find the connected components that are left without ${x}. A pair is separated exactly when its vertices are in different components.`, con: ['Cut vertices', 'Connected components'], st: [[`Components without ${x}`, parts.map((y) => `- {${y.join(', ')}}: ${count(y.length, 'vertex', 'vertices')}`).join('\n')], ['Pairs in the same component', `$${sz.map((y) => `\\binom{${y}}{2}`).join(' + ')} = ${same}$`], ['Separated pairs', `$\\binom{7}{2} - ${same} = 21 - ${same} = ${ans}$`]], pit: [`The pairs that contain ${x} itself are not counted, because ${x} has been removed.`] }
    }
    const v = { art: art.length, both: art.length + br.length }[ask]
    return { t: `${T} The number of ${{ art: 'cut vertices', both: 'cut vertices plus the number of bridges' }[ask]} is ______.`, nat: v, chk: () => ({ art: artB.length, both: artB.length + brB.length })[ask], ...base, st: [...st, ['Count', ask === 'both' ? `$${art.length} + ${br.length} = ${v}$` : `The number is **${v}**.`]], pit: ['An end of a bridge is a cut vertex only if it has another edge.'] }
  }),
})

F({
  id: 'algo-knap-table', s: 'algo', tp: 'dp', m: 2, w: 1.4, tpl: 'algo.knap', tags: ['dynamic-programming', 'knapsack', 'memoization'], basis: ['cse-2018-cs-48', 'cse-2021-2-cs-55', 'cse-2026-2-cs-29'],
  gen: (r) => until(() => {
    const n = r.int(4, 5)
    const w = r.sample(range(2, 8), n)
    const v = range(1, n).map((_, i) => w[i] * r.int(2, 5) + r.int(0, 4))
    const W = r.int(9, 13)
    const ask = r.pick(['opt', 'entry', 'unb', 'gain'])
    const K = range(0, n).map(() => Array(W + 1).fill(0))
    for (let i = 1; i <= n; i++) for (let j = 0; j <= W; j++) K[i][j] = Math.max(K[i - 1][j], j >= w[i - 1] ? K[i - 1][j - w[i - 1]] + v[i - 1] : 0)
    const brute = (m, cap_) => { let b = 0; for (let q = 0; q < 1 << m; q++) { let a = 0; let z = 0; for (let i = 0; i < m; i++) if (q & (1 << i)) { a += w[i]; z += v[i] } if (a <= cap_) b = Math.max(b, z) } return b }
    const it = tbl(['Item', ...range(1, n)], [['Weight', ...w], ['Value', ...v]])
    if (ask === 'unb') {
      const m = 4; const U = [0]; const by = ['–']
      for (let j = 1; j <= W; j++) { U[j] = U[j - 1]; by[j] = '–'; for (let i = 0; i < m; i++) if (w[i] <= j && U[j - w[i]] + v[i] > U[j]) { U[j] = U[j - w[i]] + v[i]; by[j] = String(i + 1) } }
      const hi = Math.max(...range(0, m - 1).map((i) => Math.floor(W / w[i]) * v[i]))
      if (U[W] <= hi) return null
      return {
        t: `There are four types of items, and any number of items of each type can be taken.\n\n${tbl(['Type', 1, 2, 3, 4], [['Weight', ...w.slice(0, 4)], ['Value', ...v.slice(0, 4)]])}\n\nThe total weight must not be more than ${W}. The largest possible total value is ______.`,
        nat: U[W], chk: () => { let b = 0; const go = (i, c, z) => { if (i === 4) { b = Math.max(b, z); return } for (let q = 0; q * w[i] <= c; q++) go(i + 1, c - q * w[i], z + q * v[i]) }; go(0, W, 0); return b },
        ap: 'Let U(j) be the best value for capacity j. The last item taken can be of any type that fits.', con: ['Unbounded knapsack', 'Dynamic programming'],
        st: [['Recurrence', '$U(0) = 0$ and $U(j) = \\max\\big(U(j - 1), \\max_i (U(j - w_i) + v_i)\\big)$ over the types with $w_i \\le j$.'], ['Fill the table', tbl(['j', ...range(0, W)], [['U(j)', ...U], ['Type taken', ...by]])], ['Answer', `$U(${W}) = ${U[W]}$`]],
        pit: [`Taking only one type gives at most ${hi}. A mixture is better here.`],
      }
    }
    const [i, j] = ask === 'entry' ? [r.int(3, n), r.int(7, W)] : [n, W]
    if (ask === 'entry' && i === n && j === W) return null
    const g = K[n][W] - K[n - 1][W]
    if (ask === 'gain' && !g) return null
    const pick = []; let c = j
    for (let q = i; q > 0; q--) if (K[q][c] !== K[q - 1][c]) { pick.unshift(q); c -= w[q - 1] }
    if (pick.length < 2) return null
    const full = tbl(['i', ...range(0, W)], range(0, n).map((q) => [q, ...K[q]]))
    return {
      t: ask === 'entry' ? `In the 0/1 knapsack problem, $K(i, j)$ is the largest total value of a subset of the items $1, 2, \\dots, i$ whose total weight is at most $j$. The items are:\n\n${it}\n\nThe value of $K(${i}, ${j})$ is ______.` : ask === 'opt' ? `A knapsack can hold a total weight of at most ${W}. Each of the following items can be taken at most once and cannot be divided.\n\n${it}\n\nThe largest total value that can be carried is ______.` : `A knapsack can hold a total weight of at most ${W}. Each of the following items can be taken at most once and cannot be divided.\n\n${it}\n\nThe largest total value with all ${n} items available minus the largest total value when item ${n} is not available is ______.`,
      nat: ask === 'gain' ? g : K[i][j], chk: () => (ask === 'gain' ? brute(n, W) - brute(n - 1, W) : brute(i, j)),
      ap: 'Fill the table row by row. Item i is either left out, or taken if it fits, and then the rest of the capacity is used by the earlier items.', con: ['0/1 knapsack', 'Dynamic programming'],
      st: [['Recurrence', '$K(i, j) = \\max(K(i-1, j),\\ K(i-1, j - w_i) + v_i)$ if $w_i \\le j$, otherwise $K(i-1, j)$, with $K(0, j) = 0$.'], ['Table', full], ['Read the answer', ask === 'gain' ? `$K(${n}, ${W}) - K(${n - 1}, ${W}) = ${K[n][W]} - ${K[n - 1][W]} = ${g}$` : `$K(${i}, ${j}) = ${K[i][j]}$. It is reached with the items ${pick.join(', ')}: weight $${pick.map((q) => w[q - 1]).join(' + ')} = ${sum(pick.map((q) => w[q - 1]))}$.`]],
      pit: ['Taking the items in order of value per unit weight does not always give the best 0/1 selection.'],
    }
  }),
})

F({
  id: 'algo-floyd', s: 'algo', tp: 'shortest-paths', m: 2, lv: 3, w: 1.5, tpl: 'algo.spprop', tags: ['floyd-warshall', 'shortest-paths', 'dynamic-programming'], basis: ['cse-2016-1-cs-38', 'cse-2020-cs-40', 'cse-2026-1-cs-31'],
  gen: (r) => until(() => {
    const n = r.pick([4, 4, 5])
    const O = Infinity
    const D0 = range(0, n - 1).map((i) => range(0, n - 1).map((j) => (i === j ? 0 : r.bool(n === 4 ? 0.68 : 0.5) ? r.pick([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) : O)))
    if (r.bool(0.6)) for (const x of D0) x.forEach((v, j) => { if (v < 0) x[j] = -v + 1 })
    const Ds = [D0]
    for (let q = 0; q < n; q++) { const P = Ds.at(-1); Ds.push(P.map((x, i) => x.map((v, j) => Math.min(v, P[i][q] + P[q][j])))) }
    if (Ds[n].some((x, i) => x[i] < 0)) return null
    const kk = r.int(2, n - 1)
    const chg = Ds.slice(1).map((M, q) => M.flatMap((x, i) => x.map((v, j) => (v !== Ds[q][i][j] ? [i, j] : null)).filter(Boolean)))
    if (chg[kk - 1].length < 2) return null
    const sh = (x) => (x === O ? '∞' : String(x))
    const show = (M) => tbl(['', ...range(1, n)], M.map((x, i) => [`**${i + 1}**`, ...x.map(sh)]))
    const ask = r.pick(['entry', 'entry', 'chg', 'when'])
    const [a, b] = r.pick(chg[kk - 1])
    const T = `The Floyd–Warshall algorithm is run on a directed graph with the vertices 1 to ${n}. $D^{(k)}[i][j]$ is the length of a shortest path from $i$ to $j$ whose intermediate vertices are all in $\\{1, \\dots, k\\}$. The matrix $D^{(0)}$ of edge weights is given below; the row is $i$, the column is $j$, and ∞ means that there is no edge.\n\n${show(D0)}`
    // Shortest simple path through vertices 1..k, by listing all of them.
    const best = (i, j, q) => { if (i === j) return 0; let m = O; const go = (u, len, seen) => { if (D0[u][j] !== O) m = Math.min(m, len + D0[u][j]); for (let z = 0; z < q; z++) if (!seen.includes(z) && z !== j && z !== i && D0[u][z] !== O) go(z, len + D0[u][z], [...seen, z]) }; go(i, 0, [i]); return m }
    const base = { ap: 'Update the matrices one after another: $D^{(k)}[i][j] = \\min(D^{(k-1)}[i][j],\\ D^{(k-1)}[i][k] + D^{(k-1)}[k][j])$.', con: ['Floyd–Warshall', 'All-pairs shortest paths'] }
    const mats = range(1, kk).map((q) => [`Matrix D(${q})`, `Paths may now go through vertex ${q}.\n\n${show(Ds[q])}`])
    const tail = mats.slice(-3)
    if (ask === 'entry') {
      const later = Ds[n][a][b]
      return { t: `${T}\n\nThe value of $D^{(${kk})}[${a + 1}][${b + 1}]$ is ______.`, nat: Ds[kk][a][b], chk: () => best(a, b, kk), ...base, st: [...tail, ['The entry', `$\\min(${sh(Ds[kk - 1][a][b]).replace('∞', '\\infty')},\\ ${Ds[kk - 1][a][kk - 1]} + ${Ds[kk - 1][kk - 1][b] < 0 ? `(${Ds[kk - 1][kk - 1][b]})` : Ds[kk - 1][kk - 1][b]}) = ${Ds[kk][a][b]}$`]], pit: [later < Ds[kk][a][b] ? `The final shortest distance is ${later}. It uses a vertex with a larger number, which is not allowed yet.` : `The entry must use only the vertices 1 to ${kk} as intermediate vertices.`] }
    }
    if (ask === 'chg') return { t: `${T}\n\nThe number of entries in which $D^{(${kk})}$ is different from $D^{(${kk - 1})}$ is ______.`, nat: chg[kk - 1].length, chk: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (best(i, j, kk) !== best(i, j, kk - 1)) c++; return c }, ...base, st: [...tail, ['Compare', `The entries that become smaller are ${chg[kk - 1].map(([i, j]) => `(${i + 1}, ${j + 1})`).join(', ')}: **${chg[kk - 1].length}** entries.`]], pit: [`Row ${kk} and column ${kk} never change in step ${kk}, because the diagonal entry is 0.`] }
    const cnt = chg.filter((x) => x.length).length
    const tot = sum(Ds[n].flat().filter((x) => x !== O))
    if (cnt < 2 || Ds[n].flat().includes(O)) return null
    return { t: `${T}\n\nThe sum of all the entries of the final matrix $D^{(${n})}$ is ______.`, nat: tot, chk: () => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) c += best(i, j, n); return c }, ...base, st: [...range(1, n).map((q) => [`Matrix D(${q})`, `Paths may now go through vertex ${q}.\n\n${show(Ds[q])}`]), ['Add the entries', `The sums of the rows are ${Ds[n].map(sum).join(', ')}. The total is $${Ds[n].map((x) => (sum(x) < 0 ? `(${sum(x)})` : sum(x))).join(' + ')} = ${tot}$.`]] }
  }),
})

F({
  id: 'algo-merge-cmp', s: 'algo', tp: 'sorting', m: 2, w: 1.4, tpl: 'algo.sortfacts', tags: ['merge-sort', 'comparisons', 'sorting'], basis: ['cse-2012-cs-39', 'cse-2015-3-cs-27', 'cse-2016-2-cs-13'],
  gen: (r) => until(() => {
    const n = r.pick([6, 7, 8, 8])
    const a = r.sample(range(3, 60), n)
    const up = r.bool()
    const hf = (z) => (up ? Math.ceil(z / 2) : Math.floor(z / 2))
    const rows = []
    let tail = 0
    const srt = (x) => {
      if (x.length < 2) return x
      const L = srt(x.slice(0, hf(x.length))); const Q = srt(x.slice(hf(x.length)))
      let i = 0; let j = 0; let c = 0; const o = []
      while (i < L.length && j < Q.length) { c++; o.push(L[i] < Q[j] ? L[i++] : Q[j++]) }
      const cp = L.length - i + Q.length - j
      tail += cp
      const z = [...o, ...L.slice(i), ...Q.slice(j)]
      rows.push([L.join(', '), Q.join(', '), z.join(', '), c, cp])
      return z
    }
    srt(a)
    const v = sum(rows.map((x) => x[3]))
    const mx = sum(rows.map((x) => x[0].split(',').length + x[1].split(',').length - 1))
    if (v === mx) return null
    const ask = r.pick(['cmp', 'cmp', 'save', 'last'])
    const lst = rows.at(-1)
    const T = `Merge sort is used to sort the array ${a.join(', ')} in ascending order. ${n % 2 || n === 6 ? `A part of $m > 1$ elements is divided into its first $\\${up ? 'lceil' : 'lfloor'} m/2 \\${up ? 'rceil' : 'rfloor'}$ elements and the rest.` : 'A part with more than one element is divided into two equal halves.'} To merge two sorted lists, the first remaining elements of both lists are compared and the smaller one is moved to the output. When one list is empty, the rest of the other list is copied without any comparison.`
    // Each merge of p + q elements saves one comparison for every element of one list above the largest of the other.
    const alt = () => { const go = (x) => { if (x.length < 2) return 0; const L = x.slice(0, hf(x.length)); const Q = x.slice(hf(x.length)); const m = Math.min(Math.max(...L), Math.max(...Q)); return go(L) + go(Q) + x.length - x.filter((y) => y > m).length }; return go(a) }
    return {
      t: `${T} The ${{ cmp: 'total number of comparisons between elements is', save: `largest possible number of comparisons for an array of ${n} elements, minus the number of comparisons made for this array, is`, last: 'number of comparisons made before the final merge starts is' }[ask]} ______.`,
      nat: { cmp: v, save: mx - v, last: v - lst[3] }[ask], chk: () => (ask === 'cmp' ? alt() : ask === 'save' ? mx - alt() : alt(a) - (n - a.filter((y) => y > Math.min(Math.max(...a.slice(0, hf(n))), Math.max(...a.slice(hf(n))))).length)),
      ap: 'A merge makes one comparison for every element that is moved while both lists are non-empty. The elements that are left at the end are copied for free.', con: ['Merge sort', 'Counting comparisons'],
      st: [['Do the merges', tbl(['First list', 'Second list', 'Merged list', 'Comparisons', 'Copied at the end'], rows)], ...(ask === 'save' ? [['Largest possible number', `A merge of $p$ and $q$ elements needs at most $p + q - 1$ comparisons. Over all the merges this gives $${rows.map((x) => x[0].split(',').length + x[1].split(',').length - 1).join(' + ')} = ${mx}$.`]] : []), ['Add', { cmp: `$${rows.map((x) => x[3]).join(' + ')} = ${v}$`, save: `For this array the number is $${rows.map((x) => x[3]).join(' + ')} = ${v}$. The difference is $${mx} - ${v} = ${mx - v}$.`, last: `Without the last row: $${rows.slice(0, -1).map((x) => x[3]).join(' + ')} = ${v - lst[3]}$` }[ask]]],
      pit: ['Counting one comparison for every element of every merge gives too many: the copied elements need none.'],
    }
  }),
})

F({
  id: 'algo-wis', s: 'algo', tp: 'dp', m: 2, lv: 3, w: 1.5, tpl: 'algo.dprec', tags: ['dynamic-programming', 'greedy', 'memoization'], basis: ['cse-2021-1-cs-40', 'cse-2021-2-cs-55', 'cse-2026-2-cs-29'],
  gen: (r) => until(() => {
    const n = r.int(6, 7)
    const J = range(1, n).map(() => { const s = r.int(0, 11); return { s, f: s + r.int(2, 6), v: r.int(2, 15) } }).sort((a, b) => a.f - b.f || a.s - b.s)
    if (new Set(J.map((j) => j.f)).size < n) return null
    const p = J.map((j) => J.filter((x) => x.f <= j.s).length)
    const O = [0]; const tk = [0]
    J.forEach((j, i) => { const a = j.v + O[p[i]]; O.push(Math.max(O[i], a)); tk.push(a > O[i] ? 1 : 0) })
    let i = n; const sel = []; while (i > 0) { if (tk[i]) { sel.unshift(i); i = p[i - 1] } else i-- }
    let end = -1; const gr = []; J.forEach((j, q) => { if (j.s >= end) { gr.push(q + 1); end = j.f } })
    const gv = sum(gr.map((q) => J[q - 1].v))
    const ask = r.pick(['opt', 'gap', 'opt', 'fee'])
    if (sel.length < 2 || p.filter((x) => x > 0).length < 3 || gv === O[n]) return null
    const story = r.pick([['requests for one lecture hall', 'fee', 'Request', 'accepted'], ['jobs for one machine', 'profit', 'Job', 'selected'], ['bookings for one sports ground', 'payment', 'Booking', 'accepted'], ['talks for one stage', 'value', 'Talk', 'selected']])
    const nm = r.shuffle(range(1, n)) // names in the question are not in the order of the finishing times
    const Q = nm.map((q, z) => ({ ...J[q - 1], z: z + 1, q })) // question name z is sorted job q
    const nameOf = (q) => `${story[2][0]}${nm.indexOf(q) + 1}`
    const brute = (g) => { let b = 0; for (let m = 0; m < 1 << n; m++) { const S = J.filter((_, q) => m & (1 << q)); if (S.every((x, a) => S.every((y, c) => a >= c || x.f <= y.s || y.f <= x.s))) b = Math.max(b, sum(S.map((x) => x.v)) - g * S.length) } return b }
    const T = `There are ${n} ${story[0]}. Each one has a start time, a finish time and a ${story[1]}.\n\n${tbl([story[2], ...Q.map((x) => `${story[2][0]}${x.z}`)], [['Start', ...Q.map((x) => x.s)], ['Finish', ...Q.map((x) => x.f)], [cap(story[1]), ...Q.map((x) => x.v)]])}\n\nTwo of them can both be ${story[3]} only if their time intervals do not overlap. One may start exactly when another one finishes.`
    const st0 = [['Sort by finish time', `Let $p$ be the number of intervals in this order that finish no later than the start of the current one.\n\n${tbl(['Position $i$', story[2], 'Start', 'Finish', cap(story[1]), '$p(i)$'], J.map((j, q) => [q + 1, nameOf(q + 1), j.s, j.f, j.v, p[q]]))}`]]
    if (ask === 'fee') {
      const g = r.int(1, 3)
      const A = [0]; J.forEach((j, q) => A.push(Math.max(A[q], j.v - g + A[p[q]])))
      if (A[n] === O[n] - g * sel.length || A[n] <= 0) return null // keep only cases where the cost changes the choice
      return { t: `${T} In addition, each one that is ${story[3]} causes a fixed cost of ${g}. The largest possible total ${story[1]} minus the total cost is ______.`, nat: A[n], chk: () => brute(g), ap: `Subtract the fixed cost from every ${story[1]}. The problem is then ordinary weighted interval scheduling.`, con: ['Weighted interval scheduling', 'Dynamic programming'], st: [...st0, ['Recurrence', `$A(i) = \\max(A(i-1),\\ v_i - ${g} + A(p(i)))$ with $A(0) = 0$.`], ['Fill the table', tbl(['i', ...range(0, n)], [['A(i)', ...A]])], ['Answer', `$A(${n}) = ${A[n]}$`]], pit: [`Solving the problem without the cost and subtracting it at the end gives $${O[n]} - ${sel.length} \\times ${g}$, which is less.`] }
    }
    return {
      t: `${T} ${ask === 'opt' ? `The largest possible total ${story[1]} is ______.` : `A greedy method always takes the interval with the earliest finish time that does not overlap the ones already taken. The largest possible total ${story[1]} minus the total ${story[1]} of the greedy method is ______.`}`,
      nat: ask === 'opt' ? O[n] : O[n] - gv, chk: () => (ask === 'opt' ? brute(0) : brute(0) - (() => { let e = -1; let z = 0; for (;;) { const c = Q.filter((x) => x.s >= e).sort((x, y) => x.f - y.f)[0]; if (!c) return z; z += c.v; e = c.f } })()),
      ap: 'Sort the intervals by finish time. The last interval is either left out, or taken together with the best choice among the intervals that end before it starts.', con: ['Weighted interval scheduling', 'Dynamic programming'],
      st: [...st0, ['Recurrence', '$A(i) = \\max(A(i-1),\\ v_i + A(p(i)))$ with $A(0) = 0$.'], ['Fill the table', `${tbl(['i', ...range(0, n)], [['A(i)', ...O]])}\n\n$A(${n}) = ${O[n]}$, reached with ${sel.map(nameOf).join(', ')}.`], ...(ask === 'gap' ? [['Greedy method', `It takes ${gr.map(nameOf).join(', ')}, with a total of $${gr.map((q) => J[q - 1].v).join(' + ')} = ${gv}$.`], ['Difference', `$${O[n]} - ${gv} = ${O[n] - gv}$`]] : [])],
      pit: ['The earliest finish time rule gives the largest number of intervals, not the largest total value.'],
    }
  }),
})

F({
  id: 'algo-mst-second', s: 'algo', tp: 'mst', m: 2, lv: 3, w: 1.6, tpl: 'algo.mstweight', tags: ['minimum-spanning-tree', 'cycle-property', 'cut-property', 'kruskal'], basis: ['cse-2015-1-cs-43', 'cse-2025-1-cs-54', 'cse-2011-cs-54'],
  gen: (r) => until(() => {
    const V = [...r.pick(['ABCDEF', 'PQRSTU', 'UVWXYZ'])]
    const P = gridPts(V)
    // Edges between neighbouring places of the 3 × 2 grid.
    const all = [[0, 1], [2, 3], [4, 5], [0, 2], [2, 4], [1, 3], [3, 5], [0, 3], [1, 2], [2, 5], [3, 4]]
    const keep = r.sample(all, r.pick([9, 9, 10]))
    const ws = r.sample(range(1, 16), keep.length)
    const E = keep.map(([a, b], i) => [V[a], V[b], ws[i]]).sort((x, y) => x[2] - y[2])
    const kr = (Es) => { const L = Object.fromEntries(V.map((v) => [v, v])); const fd = (x) => (L[x] === x ? x : fd(L[x])); const t = Es.filter(([a, b]) => { const [x, y] = [fd(a), fd(b)]; L[x] = y; return x !== y }); return t.length === V.length - 1 ? t : null }
    const T = kr(E)
    if (!T) return null
    const W = (t) => sum(t.map((e) => e[2]))
    const nm = (e) => `${e[0]}${e[1]}`
    const pathMax = (a, b) => { const go = (v, seen) => { if (v === b) return []; for (const e of T) if (e.includes(v)) { const w = e[0] === v ? e[1] : e[0]; if (seen.includes(w)) continue; const q = go(w, [...seen, w]); if (q) return [e, ...q] } return null }; return go(a, [a]).reduce((x, y) => (x[2] > y[2] ? x : y)) }
    const out = E.filter((e) => !T.includes(e)).map((e) => { const m = pathMax(e[0], e[1]); return [e, m, e[2] - m[2]] })
    const d = Math.min(...out.map((x) => x[2]))
    const trees = () => { const o = []; for (let m = 0; m < 1 << E.length; m++) { const S = E.filter((_, i) => m & (1 << i)); if (S.length === V.length - 1 && kr(S)) o.push(W(S)) } return o.sort((a, b) => a - b) }
    const ask = r.pick(['second', 'second', 'del', 'range'])
    const fig = graphFig(P, E, { title: `Weighted undirected graph with edges ${[...E].sort((x, y) => byName(nm(x), nm(y))).map((e) => `${e[0]}–${e[1]} ${e[2]}`).join(', ')}` })
    const s1 = ['Minimum spanning tree', `Kruskal's algorithm takes the edges ${T.map((e) => `${nm(e)} (${e[2]})`).join(', ')}. The weight is $${T.map((e) => e[2]).join(' + ')} = ${W(T)}$.`]
    const base = { fig, con: ['Minimum spanning tree', 'Edge exchange'] }
    const G = 'All the edge weights of the undirected graph shown in the figure are different.'
    const tab = tbl(['Edge outside the tree', 'Heaviest tree edge on its cycle', 'Increase'], out.map(([e, m, x]) => [`${nm(e)} (${e[2]})`, `${nm(m)} (${m[2]})`, x]))
    if (ask === 'second') return { t: `${G} Among all the spanning trees other than the minimum spanning tree, the smallest possible total weight is ______.`, nat: W(T) + d, chk: () => trees()[1], ...base, ap: 'A second best spanning tree differs from the minimum spanning tree in exactly one edge. Try every edge outside the tree and exchange it with the heaviest tree edge on the cycle it closes.', st: [s1, ['Try every exchange', tab], ['Take the smallest increase', `$${W(T)} + ${d} = ${W(T) + d}$`]], pit: ['The lightest edge outside the tree does not always give the best exchange; the edge that it replaces matters as well.'] }
    if (ask === 'del') {
      const e = r.pick(T)
      const T2 = kr(E.filter((x) => x !== e))
      if (!T2) return null
      const nw = T2.find((x) => !T.includes(x))
      const side = [e[0]]; for (let q = 0; q < side.length; q++) for (const x of T) if (x !== e && x.includes(side[q])) { const w = x[0] === side[q] ? x[1] : x[0]; if (!side.includes(w)) side.push(w) }
      const cut = E.filter((x) => x !== e && side.includes(x[0]) !== side.includes(x[1]))
      if (cut.length < 2) return null
      return { t: `${G} Edge ${nm(e)} is removed from the graph. The weight of a minimum spanning tree of the new graph minus the weight of the minimum spanning tree of the original graph is ______.`, nat: W(T2) - W(T), chk: () => { const E2 = E.filter((x) => x !== e); let b = Infinity; for (let m = 0; m < 1 << E2.length; m++) { const S = E2.filter((_, i) => m & (1 << i)); if (S.length === V.length - 1 && kr(S)) b = Math.min(b, W(S)) } return b - trees()[0] }, ...base, ap: 'If the removed edge is in the minimum spanning tree, the tree falls into two parts. The lightest other edge between the parts repairs it.', st: [s1, ['Two parts', `Without ${nm(e)}, one part of the tree is {${[...side].sort().join(', ')}}. The other edges between the parts are ${cut.map((x) => `${nm(x)} (${x[2]})`).join(', ')}.`], ['Repair the tree', `The lightest is ${nm(nw)} with weight ${nw[2]}. The change is $${nw[2]} - ${e[2]} = ${nw[2] - e[2]}$.`]] }
    }
    const [e, m] = r.pick(out)
    if (m[2] < 2) return null
    return { t: `${G} The weight of the edge ${nm(e)}, now ${e[2]}, is reduced to a positive integer $x$, and all the other weights stay the same. The largest value of $x$ for which every minimum spanning tree of the graph contains ${nm(e)} is ______.`, nat: m[2] - 1, chk: () => { for (let x = e[2] - 1; x > 0; x--) { const E2 = E.map((q) => (q === e ? [e[0], e[1], x] : q)); let b = Infinity; let withE = true; for (let z = 0; z < 1 << E2.length; z++) { const S = E2.filter((_, i) => z & (1 << i)); if (S.length !== V.length - 1 || !kr(S)) continue; const c = W(S); const has = S.some((q) => q[0] === e[0] && q[1] === e[1]); if (c < b) { b = c; withE = has } else if (c === b) withE &&= has } if (withE) return x } return 0 }, ...base, ap: 'Add the edge to the minimum spanning tree and look at the cycle it closes. The edge is needed when it is lighter than the heaviest other edge of that cycle.', st: [s1, ['Cycle closed by the edge', `Between ${e[0]} and ${e[1]} the heaviest edge on the tree path is ${nm(m)} with weight ${m[2]}.`], ['Compare', `If $x > ${m[2]}$ the edge is not used. If $x = ${m[2]}$ there are minimum spanning trees with it and without it. If $x < ${m[2]}$ every minimum spanning tree contains it.`], ['Largest value', `$x = ${m[2]} - 1 = ${m[2] - 1}$`]], pit: ['With equal weights the edge can be in a minimum spanning tree, but it does not have to be.'] }
  }),
})

F({
  id: 'algo-tombstone', near: true, s: 'algo', tp: 'hashing', m: 2, lv: 3, w: 1.7, tpl: 'algo.probe', tags: ['hashing', 'open-addressing', 'linear-probing'], basis: ['cse-2026-1-cs-14', 'cse-2025-1-cs-55', 'cse-2026-2-cs-20'],
  gen: (r) => until(() => {
    const m = r.pick([10, 11, 13])
    const add = r.pick([0, 0, 3, 5])
    const h = (x) => (x + add) % m
    const hs = add ? `(k + ${add}) \\bmod ${m}` : `k \\bmod ${m}`
    const n = r.int(6, m - 3)
    const pool_ = r.sample(range(11, 99), n + 2)
    const keys = pool_.slice(0, n)
    const DEL = '×'
    const tab = Array(m).fill(null)
    const log = []
    const find = (x) => { const tr = []; let j = h(x); let mark = -1; for (let c = 0; c < m; c++, j = (j + 1) % m) { tr.push(j); if (tab[j] === x) return { tr, at: j, mark }; if (tab[j] === DEL && mark < 0) mark = j; if (tab[j] === null) return { tr, at: -1, mark, end: j } } return { tr, at: -1, mark } }
    const ins = (x) => { const q = find(x); const at = q.mark >= 0 ? q.mark : q.end; if (at === undefined || at < 0) return null; tab[at] = x; return { ...q, put: at } }
    for (const x of keys) { const q = ins(x); if (!q) return null; log.push([`insert ${x}`, h(x), q.tr.join(' → '), `stored in slot ${q.put}`]) }
    const show = () => tab.map((x, i) => `${i}: ${x === null ? 'empty' : x === DEL ? 'deleted' : x}`).join(', ')
    const dels = r.sample(keys, 2)
    const l2 = []
    for (const x of dels) { const q = find(x); tab[q.at] = DEL; l2.push([`delete ${x}`, h(x), q.tr.join(' → '), `slot ${q.at} marked as deleted`]) }
    const before = [...tab]
    const ask = r.pick(['miss', 'slot', 'hit', 'slot'])
    const T = `A hash table has ${m} slots, numbered 0 to ${m - 1}, and uses the hash function $h(k) = ${hs}$ with linear probing. When a key is deleted, its slot is marked as deleted. A search goes past slots that are marked as deleted and stops at an empty slot or when it finds the key. An insertion first searches for the key. If the key is not found, it is stored in the first slot marked as deleted that was seen in this search, or in the empty slot at the end if there was no such slot.\n\nStarting from an empty table, the keys ${keys.join(', ')} are inserted in this order. Then the keys ${dels.join(' and ')} are deleted.`
    const st = [['Insert the keys', tbl(['Operation', 'h(k)', 'Slots examined', 'Result'], log)], ['Delete two keys', `${tbl(['Operation', 'h(k)', 'Slots examined', 'Result'], l2)}\n\nTable: ${show()}.`]]
    const base = { ap: 'Keep three kinds of slots apart: used, empty and deleted. A deleted slot does not stop a search, but it can take a new key.', con: ['Linear probing', 'Deletion with markers'] }
    // Keep only searches that really pass a marker.
    const crosses = (tr) => tr.some((j) => before[j] === DEL)
    if (ask === 'hit') { const x = r.pick(keys.filter((y) => !dels.includes(y))); const q = find(x); if (!crosses(q.tr) || q.tr.length < 3) return null; return { t: `${T} The number of slots examined in a search for the key ${x} is now ______.`, nat: q.tr.length, chk: () => ((tab.indexOf(x) - h(x) + m) % m) + 1, ...base, st: [...st, [`Search for ${x}`, `$h(${x}) = ${h(x)}$. The slots examined are ${q.tr.join(', ')}. The key is found in slot ${q.at} after **${q.tr.length}** slots.`]], pit: ['If a deleted slot were treated as empty, the search would stop too early and miss the key.'] } }
    const x = pool_[n]
    const q = find(x)
    if (!crosses(q.tr) || q.tr.length < 3) return null
    if (ask === 'miss') return { t: `${T} The number of slots examined in a search for the key ${x}, which is not in the table, is ______. (The empty slot at which the search stops is counted.)`, nat: q.tr.length, chk: () => { let j = h(x); let c = 1; while (before[j] !== null) { j = (j + 1) % m; c++ } return c }, ...base, st: [...st, [`Search for ${x}`, `$h(${x}) = ${h(x)}$. The slots examined are ${q.tr.join(', ')}. Slot ${q.end} is empty, so the search stops after **${q.tr.length}** slots.`]], pit: ['Slots that are marked as deleted are examined and passed.'] }
    const y = pool_[n + 1]
    const i1 = ins(x); const i2 = ins(y)
    if (!i1 || !i2 || (i2.tr.length < 2 && i1.put === h(x))) return null
    return { t: `${T} After that the keys ${x} and ${y} are inserted in this order. The number of the slot in which ${x} is stored plus the number of the slot in which ${y} is stored is ______.`, nat: i1.put + i2.put, chk: () => { const t = [...before]; let s_ = 0; for (const z of [x, y]) { let j = h(z); while (t[j] !== null && t[j] !== DEL) j = (j + 1) % m; t[j] = z; s_ += j } return s_ }, ...base, st: [...st, ['Insert two more keys', tbl(['Operation', 'h(k)', 'Slots examined', 'Result'], [[`insert ${x}`, h(x), i1.tr.join(' → '), `stored in slot ${i1.put}`], [`insert ${y}`, h(y), i2.tr.join(' → '), `stored in slot ${i2.put}`]])], ['Add the slot numbers', `$${i1.put} + ${i2.put} = ${i1.put + i2.put}$`]], pit: ['The search must go on to an empty slot, to be sure that the key is not in the table, before the first deleted slot is used again.'] }
  }),
})

/* ════════ Algorithms, 1 mark ════════ */
F({
  id: 'algo-radix', near: true, s: 'algo', tp: 'sorting', m: 1, w: 1.5, tpl: 'algo.sortfacts', tags: ['radix-sort', 'linear-time-sorting', 'sorting'], basis: ['cse-2021-1-cs-9', 'cse-2013-cs-30', 'cse-2016-1-cs-13'],
  gen: (r) => until(() => {
    if (r.bool(0.6)) {
      const n = r.int(6, 7)
      const ds = r.sample(range(1, 9), 4)
      const a = [...new Set(range(1, n).map(() => 100 * r.pick(ds) + 10 * r.pick(ds) + r.pick(ds)))]
      if (a.length < n) return null
      const dg = (x, p) => Math.floor(x / 10 ** p) % 10
      const by = (x, p) => [...x].sort((y, z) => dg(y, p) - dg(z, p))
      const P1 = by(a, 0); const P2 = by(P1, 1)
      const kk = r.int(1, 2)
      const c = kk === 1 ? P1 : P2
      const J = (x) => x.join(', ')
      const un = [...a].reverse()
      const W = [
        [J(by(a, 2)), 'This sorts by the most significant digit first. The method starts with the last digit.'],
        [J(kk === 1 ? P2 : P1), kk === 1 ? 'This is the array after two passes.' : 'This is the array after only one pass.'],
        [J([...a].sort((x, y) => x - y)), 'This is the sorted array, which is reached only after the third pass.'],
        [J(kk === 1 ? by(un, 0) : by(a, 1)), kk === 1 ? 'Here numbers with equal last digits have changed their order, so the pass was not stable.' : 'This sorts by the tens digit but ignores the order made by the first pass.'],
      ].filter((x) => x[0] !== J(c))
      return {
        t: `The numbers ${J(a)} are sorted in ascending order with radix sort. In each pass the numbers are sorted by one decimal digit with a stable sorting method, starting with the least significant digit. Which one of the following is the order of the numbers after ${kk === 1 ? 'the first pass' : 'the second pass'}?`,
        mcq: { c: [J(c), `Each pass keeps the earlier order of numbers with the same digit.`], w: r.shuffle(W) },
        chk: () => J([...a].sort((x, y) => (x % 10 ** kk) - (y % 10 ** kk) || a.indexOf(x) - a.indexOf(y))) === J(c),
        ap: `After pass $j$ the numbers are in order of their last $j$ digits, and equal ones keep their order from the input.`, con: ['Radix sort', 'Stable sorting'],
        st: [['First pass, units digit', J(P1)], ...(kk === 2 ? [['Second pass, tens digit', J(P2)]] : []), ['Check', `The last ${kk === 1 ? 'digits' : 'two digits'} are now ${c.map((x) => String(x % 10 ** kk).padStart(kk, '0')).join(', ')}, which is in ascending order.`]],
      }
    }
    const n = r.int(8, 10); const K = r.int(4, 6)
    const a = range(1, n).map(() => r.int(0, K))
    const cnt = range(0, K).map((v) => a.filter((x) => x === v).length)
    const cum = cnt.map((_, v) => sum(cnt.slice(0, v + 1)))
    if (cnt.filter((x) => x > 1).length < 2) return null
    const i = r.int(2, n - 1)
    const x = a[i - 1]
    if (cnt[x] < 2 || !x) return null
    const later = a.slice(i).filter((y) => y === x).length
    const pos = cum[x] - later
    return {
      t: `Counting sort is used on the array A[1..${n}] = ${a.join(', ')}, whose elements are integers from 0 to ${K}. First C[v] is set to the number of elements that are less than or equal to v, for every v. Then A is read from the last element to the first: each element x is written to position C[x] of the output array B[1..${n}], and C[x] is decreased by 1. The position in B at which the element A[${i}] is written is ______.`,
      nat: pos, chk: () => a.filter((y, q) => y < x || (y === x && q <= i - 1)).length,
      ap: 'Counting sort is stable: equal elements keep their order. Count the elements that must come before A[i].', con: ['Counting sort', 'Stable sorting'],
      st: [['Array C', tbl(['v', ...range(0, K)], [['Number of v', ...cnt], ['C[v] at the start', ...cum]])], [`Elements equal to ${x} after position ${i}`, `There ${later === 1 ? 'is 1 such element' : `are ${later || 'no'} such elements`}. ${later ? 'They are written first and decrease C.' : 'So C has not been decreased yet.'}`], ['Position', `$C[${x}] - ${later} = ${cum[x]} - ${later} = ${pos}$`]],
    }
  }),
})

const SORTS = {
  insertion: ['insertion sort', (a, q) => [...a.slice(0, q + 1).sort((x, y) => x - y), ...a.slice(q + 1)], (q) => `after ${q} passes the first ${q + 1} elements are sorted among themselves, and the rest has not been touched`],
  selection: ['selection sort', (a, q) => { const b = [...a]; for (let i = 0; i < q; i++) { let m = i; for (let j = i; j < b.length; j++) if (b[j] < b[m]) m = j; [b[i], b[m]] = [b[m], b[i]] } return b }, (q) => `after ${q} passes the ${q} smallest elements are at the front in their final places`],
  bubble: ['bubble sort', (a, q) => { const b = [...a]; for (let i = 0; i < q; i++) for (let j = 0; j + 1 < b.length; j++) if (b[j] > b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]]; return b }, (q) => `after ${q} passes the ${q} largest elements are at the end in their final places`],
  merge: ['bottom-up merge sort', (a, q) => { let b = [...a]; for (let z = 0, w = 2; z < q; z++, w *= 2) b = range(0, Math.ceil(b.length / w) - 1).flatMap((i) => b.slice(i * w, i * w + w).sort((x, y) => x - y)); return b }, (q) => `after ${q} passes every block of ${2 ** q} elements is sorted`],
}
F({
  id: 'algo-sort-state', s: 'algo', tp: 'sorting', m: 1, w: 1.6, tpl: 'algo.sortfacts', tags: ['sorting', 'insertion-sort', 'selection-sort', 'bubble-sort'], basis: ['cse-2009-cs-11', 'cse-2013-cs-6', 'cse-2016-1-cs-13'],
  gen: (r) => until(() => {
    const a = r.sample(range(2, 60), 8)
    const J = (x) => x.join(', ')
    const q = 2
    const ks = Object.keys(SORTS)
    const S = Object.fromEntries(ks.map((z) => [z, J(SORTS[z][1](a, q))]))
    if (new Set([...Object.values(S), J(a), J([...a].sort((x, y) => x - y))]).size < 6) return null
    const alg = r.pick(ks)
    const defs = `The array is to be sorted in ascending order. Insertion sort inserts the next element into the sorted front part in each pass, starting with the second element. Selection sort exchanges the smallest element of the unsorted part with the first element of that part in each pass. Bubble sort goes from left to right in each pass and exchanges neighbours that are in the wrong order. Bottom-up merge sort merges neighbouring blocks of sizes 1, 2, 4, … in its passes.`
    const st = [[`What ${q} passes of each method do`, ks.map((z) => `- ${cap(SORTS[z][0])}: ${SORTS[z][2](q)}.`).join('\n')], [`The array after ${q} passes`, tbl(['Method', 'Array'], ks.map((z) => [SORTS[z][0], S[z]]))]]
    const con = ['Sorting algorithms', 'Invariant of a pass']
    // The invariant of the method, tested on its state.
    const srt = [...a].sort((x, y) => x - y)
    const chk = () => { const s2 = S[alg].split(', ').map(Number); const asc = (x) => x.every((y, i) => !i || x[i - 1] < y); return alg === 'insertion' ? asc(s2.slice(0, 3)) && J(s2.slice(3)) === J(a.slice(3)) : alg === 'selection' ? J(s2.slice(0, 2)) === J(srt.slice(0, 2)) : alg === 'bubble' ? J(s2.slice(-2)) === J(srt.slice(-2)) : asc(s2.slice(0, 4)) && asc(s2.slice(4)) }
    if (r.bool()) return { t: `Consider the array ${J(a)}. ${defs}\n\nAfter exactly two passes of one of these methods the array is ${S[alg]}. Which method was used?`, mcq: { c: [cap(SORTS[alg][0]), `This is the state it produces: ${SORTS[alg][2](q)}.`], w: ks.filter((z) => z !== alg).map((z) => [cap(SORTS[z][0]), `Two passes of it give ${S[z]}.`]) }, chk, ap: 'For each method, recall what must be true after two passes, and test it on the given array.', con, st: [...st, ['Compare', `Only ${SORTS[alg][0]} gives the array in the question.`]] }
    return { t: `Consider the array ${J(a)}. ${defs}\n\nWhich one of the following is the array after exactly two passes of ${SORTS[alg][0]}?`, mcq: { c: [S[alg], `${cap(SORTS[alg][2](q))}.`], w: ks.filter((z) => z !== alg).map((z) => [S[z], `This is the array after two passes of ${SORTS[z][0]}.`]) }, chk, ap: `Use what is true for ${SORTS[alg][0]} after two passes, then check the elements that have not been placed yet.`, con, st: [...st, ['Choose', `For ${SORTS[alg][0]} the array is ${S[alg]}.`]] }
  }),
})

pool({
  id: 'algo-pool-hash', s: 'algo', tp: 'hashing', m: 1, w: 1.6, tpl: 'algo.hashprob', tags: ['hashing', 'load-factor', 'chaining', 'open-addressing'], basis: ['cse-2014-3-cs-40', 'cse-2023-cs-10', 'cse-2022-cs-6'],
  stem: 'A hash table with $m$ slots stores $n$ different keys. Which of the following statements is/are TRUE?',
  idea: 'The load factor is $n/m$. With chaining it can be larger than 1; with open addressing every key needs a slot of its own, and a search follows the probe sequence of the key.',
  items: [
    ['With chaining, the load factor can be greater than 1.', true, 'A slot can hold a chain with any number of keys.'],
    ['With open addressing, the load factor can be greater than 1.', false, 'Every key is stored in a slot of its own, so $n \\le m$.'],
    ['With chaining, the average length of the $m$ chains is always $n/m$, whatever the hash function is.', true, 'The lengths of the chains add up to $n$.'],
    ['With chaining, a search takes $\\Theta(n)$ time in the worst case.', true, 'All the keys can be in one chain.'],
    ['If $n \\le m$, no two keys can have the same hash value.', false, 'Different keys can always be mapped to the same slot, even in a nearly empty table.'],
    ['If $n > m$, at least two keys have the same hash value.', true, 'There are more keys than slots, so the pigeonhole principle applies.'],
    ['With linear probing, long runs of occupied slots tend to grow longer.', true, 'A key that hashes to any slot of a run is added at its end. This is called primary clustering.'],
    ['With quadratic probing, two keys with the same initial slot have the same probe sequence.', true, 'The later slots depend only on the initial slot and the probe number.'],
    ['With double hashing, two keys with the same initial slot always have the same probe sequence.', false, 'The step is given by the second hash function, which can differ for the two keys.'],
    ['With open addressing, a key can be deleted simply by making its slot empty, without any effect on later searches.', false, 'A search for a key stored further along the probe sequence would stop at the empty slot.'],
    ['With linear probing and a full table ($n = m$), an unsuccessful search examines all $m$ slots.', true, 'There is no empty slot that could stop it earlier.'],
    ['If $m = 2^p$ and $h(k) = k \\bmod m$, the hash value depends only on the last $p$ bits of the key.', true, 'The remainder after division by $2^p$ is exactly the last $p$ bits.'],
    ['With chaining, a new key that is known to be absent can be inserted in $O(1)$ time in the worst case.', true, 'It is put at the head of its chain.'],
    ['With double hashing, the probe sequence visits all the slots only if the step has no common factor with $m$ greater than 1.', true, 'With a common factor $d > 1$ only $m/d$ slots are visited.'],
    ['With chaining, doubling the number of slots always halves the length of the longest chain.', false, 'All the keys of the longest chain can fall into one slot again.'],
  ],
})
