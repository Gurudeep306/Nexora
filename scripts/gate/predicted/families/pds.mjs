/* Programming and Data Structures: predicted question families.
   `run` holds a complete C program and the output it must print: verify-c.mjs
   compiles and runs every one of them. */
import { F, pool, R, k, code, tbl, bin, range, sum, C, fx, treeFig, treeScene } from '../lib.mjs'
const s = 'pds'
const prog = (body, pre = '') => `#include <stdio.h>\n${pre}int main() {\n${body.replace(/^\n|\s+$/g, '').split('\n').map((l) => (l ? `    ${l}` : l)).join('\n')}\n    return 0;\n}`
const ASK = 'The output of the program is ______.'

/* ── C: loops ── */
F({
  id: 'pds-digit-loop', s, tp: 'c', m: 2, tpl: 'pds.cloop', w: 1.2, tags: ['c-programming', 'loops', 'integer-division'], basis: ['cse-2025-1-cs-53', 'cse-2025-2-cs-53', 'cse-2024-1-cs-8'],
  gen(r) {
    const n = r.int(1000, 9999)
    const b = r.pick([10, 10, 8, 6, 4])
    const V = r.pick([
      ['r = r * B + n % B;', (a, d) => a * b + d, 0, 'builds the number whose base-B digits are those of n in reverse order'],
      ['r = r + (n % B) * (n % B);', (a, d) => a + d * d, 0, 'adds the squares of the base-B digits of n'],
      ['if ((n % B) % 2) r = r + n % B; else r = r - n % B;', (a, d) => (d % 2 ? a + d : a - d), 0, 'adds the odd base-B digits and subtracts the even ones'],
      ['if (n % B > r) r = n % B;', (a, d) => Math.max(a, d), 0, 'keeps the largest base-B digit of n'],
      ['r = 2 * r + n % B;', (a, d) => 2 * a + d, 0, 'doubles r and adds the next base-B digit, starting from the last digit'],
    ])
    let x = n
    let a = V[2]
    const rows = []
    while (x > 0) { const d = x % b; a = V[1](a, d); rows.push([x, d, a, Math.floor(x / b)]); x = Math.floor(x / b) }
    const src = prog(`int n = ${n}, r = ${V[2]};\nwhile (n > 0) {\n    ${V[0].replace(/B/g, b)}\n    n = n / ${b};\n}\nprintf("%d", r);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: a, run: { src, out: String(a) },
      ap: `Each pass takes the last base-${b} digit with ${k(`n % ${b}`)} and drops it with ${k(`n / ${b}`)}. The body ${V[3].replace('B', b)}.`,
      con: ['Digit extraction', 'Integer division'],
      an: { kind: 'table', cols: ['n', `n % ${b}`, 'r after', `n / ${b}`], rows, reveal: 0 },
      st: [['What one pass does', `The body ${V[3].replace('B', b)}.`], ['Trace the loop', tbl(['n', k(`n % ${b}`), 'r after the pass', 'new n'], rows), { reveal: rows.length * 4 }], ['Output', `The loop stops when n becomes 0, and the program prints **${a}**.`]],
      pit: ['Integer division truncates, so the last pass has n smaller than the divisor and then n becomes 0.'],
    }
  },
})
F({
  id: 'pds-bit-loop', s, tp: 'c', m: 2, tpl: 'pds.cloop', tags: ['c-programming', 'bitwise-operators', 'loops'], basis: ['cse-2022-cs-34', 'cse-2025-2-cs-53', 'cse-2019-cs-27'],
  gen(r) {
    const n = r.int(60, 500)
    const V = r.pick([
      ['while (n) {\n    n = n & (n - 1);\n    c++;\n}', (x) => { const o = []; let c = 0; while (x) { const y = x & (x - 1); c++; o.push([x, x.toString(2), y, c]); x = y } return [c, o] }, `${k('n & (n - 1)')} clears the lowest 1 bit, so the loop runs once for each 1 in the binary form of n.`, ['n', 'binary', 'n & (n - 1)', 'c']],
      ['while (n) {\n    c = c + (n ^ (n >> 1)) % 2;\n    n = n >> 1;\n}', (x) => { const o = []; let c = 0; while (x) { const d = (x ^ (x >> 1)) % 2; c += d; o.push([x, x.toString(2), d, c]); x >>= 1 } return [c, o] }, `${k('(n ^ (n >> 1)) % 2')} is 1 when the last two bits of n differ, so the loop counts changes between neighbouring bits (the bit before the first 1 counts as 0).`, ['n', 'binary', 'last two bits differ', 'c']],
      ['while (n > 1) {\n    if (n & 1) n = 3 * n + 1;\n    else n = n >> 1;\n    c++;\n}', (x) => { const o = []; let c = 0; while (x > 1) { const y = x & 1 ? 3 * x + 1 : x >> 1; c++; o.push([x, x & 1 ? 'odd' : 'even', y, c]); x = y } return [c, o] }, 'An odd n becomes 3n + 1 and an even n is halved. c counts the steps until n reaches 1.', ['n', 'parity', 'new n', 'c']],
      ['while (n) {\n    c = c * 2 + (n & 1);\n    n >>= 1;\n}', (x) => { const o = []; let c = 0; while (x) { c = c * 2 + (x & 1); o.push([x, x.toString(2), x & 1, c]); x >>= 1 } return [c, o] }, 'The last bit of n is moved onto the end of c, so c becomes the bits of n in reverse order.', ['n', 'binary', 'n & 1', 'c']],
    ])
    let m = V[0].includes('3 * n') ? r.pick([3, 5, 6, 10, 11, 12, 13, 17, 20, 21, 26, 34, 40, 52]) : n
    const [c, rows] = V[1](m)
    const src = prog(`int n = ${m}, c = 0;\n${V[0]}\nprintf("%d", c);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: c, run: { src, out: String(c) },
      ap: 'Understand what one pass does to the binary form of n, then trace the loop to confirm.',
      con: ['Bitwise operators', 'Loop tracing'],
      st: [['Meaning of one pass', V[2]], ['Trace', tbl(V[3], rows)], ['Output', `The program prints **${c}**.`]],
      pit: [`${k('>>')} by one is integer division by 2 for non-negative integers.`],
    }
  },
})
F({
  id: 'pds-nested-loop', s, tp: 'c', m: 2, tpl: 'pds.cloop', tags: ['c-programming', 'nested-loops', 'control-flow'], basis: ['cse-2024-1-cs-38', 'cse-2025-2-cs-23', 'cse-2021-1-cs-48'],
  gen(r) {
    const n = r.int(5, 9)
    const st = r.pick([1, 2, 3])
    const q = r.pick([2, 3])
    const br = r.pick(['break', 'continue'])
    const thr = r.int(2, 4)
    const lines = []
    let c = 0
    for (let i = 1; i <= n; i += 1) { const js = []; for (let j = i; j <= n; j += st) { if ((i + j) % q === 0 && j > thr) { if (br === 'break') break; continue } c += j - i + 1; js.push(j - i + 1) } lines.push([i, js.length ? js.join(' + ') : '–', c]) }
    const src = prog(`int i, j, c = 0;\nfor (i = 1; i <= ${n}; i++)\n    for (j = i; j <= ${n}; j += ${st}) {\n        if ((i + j) % ${q} == 0 && j > ${thr}) ${br};\n        c += j - i + 1;\n    }\nprintf("%d", c);`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: c, run: { src, out: String(c) },
      ap: `Fix i and list the values of j. ${br === 'break' ? 'The first j that satisfies the condition ends the inner loop.' : 'Every j that satisfies the condition is skipped, but the inner loop goes on.'}`,
      con: ['Nested loops', br],
      st: [['Effect of the condition', `When (i + j) is divisible by ${q} and j > ${thr}, ${br === 'break' ? 'control leaves the inner loop, so later values of j are not visited' : 'the addition is skipped and j moves on by ' + st}.`], ['Contribution of each i', tbl(['i', 'values of j - i + 1 added', 'c so far'], lines)], ['Output', `The program prints **${c}**.`]],
      pit: [br === 'break' ? '`break` leaves only the inner loop; the outer loop continues.' : '`continue` still performs the update of j in a `for` loop.'],
    }
  },
})
F({
  id: 'pds-gcd-loop', s, tp: 'c', m: 1, tpl: 'pds.cloop', w: 0.7, tags: ['c-programming', 'gcd', 'loops'], basis: ['cse-2025-2-cs-23'],
  gen(r) {
    const g = r.int(3, 15)
    let [p, q] = [r.int(4, 15), r.int(4, 15)]
    const G = (a, b) => (b ? G(b, a % b) : a)
    while (p === q || G(p, q) > 1) q = r.int(4, 15)
    const [x0, y0] = [p * g, q * g]
    let [x, y, c] = [x0, y0, 0]
    const rows = []
    do { if (x > y) x -= y; else y -= x; c++; rows.push([c, x, y]) } while (x !== y)
    const cnt = r.bool()
    const src = prog(`int x = ${x0}, y = ${y0}, c = 0;\ndo {\n    if (x > y) x = x - y;\n    else y = y - x;\n    c++;\n} while (x != y);\nprintf("%d", ${cnt ? 'c' : 'x'});`)
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: cnt ? c : x, run: { src, out: String(cnt ? c : x) },
      ap: "This is Euclid's algorithm by repeated subtraction: subtracting the smaller number from the larger never changes their greatest common divisor.",
      con: ["Euclid's algorithm", 'do-while loop'],
      st: [['Loop invariant', `$\\gcd(x, y)$ stays the same in every pass, and the loop ends when $x = y = \\gcd(${x0}, ${y0})$.`], ['Trace', rows.length <= 12 ? tbl(['pass', 'x', 'y'], rows) : tbl(['pass', 'x', 'y'], [...rows.slice(0, 5), ['…', '…', '…'], ...rows.slice(-4)])], ['Output', cnt ? `There are **${c}** subtractions.` : `$\\gcd(${x0}, ${y0}) = ${g}$, so the program prints **${g}**.`]],
      ...(cnt ? { sc: 'The number of subtractions is the sum of the quotients in Euclid\'s division algorithm, minus 1.' } : { sc: `Recognise the loop: the answer is the gcd, $${x0} = ${g} \\times ${p}$ and $${y0} = ${g} \\times ${q}$.` }),
    }
  },
})

/* ── C: pointers, parameters, scope ── */
F({
  id: 'pds-ptr-array', s, tp: 'c', m: 2, tpl: 'pds.cptr', tags: ['pointers', 'pointer-arithmetic', 'arrays'], basis: ['cse-2025-2-cs-52', 'cse-2024-2-cs-26', 'cse-2022-cs-11', 'cse-2026-2-cs-50'],
  gen(r) {
    const n = 6
    const a = range(1, n).map(() => r.int(2, 30))
    const a0 = [...a]
    let p = r.int(0, 1)
    const p0 = p
    const log = []
    const L = []
    let x = 0
    const O = [
      ['x += *p++;', () => { x += a[p]; const o = `adds a[${p}] = ${a[p]} to x, then p moves to a[${p + 1}]`; p++; return o }],
      ['x += *++p;', () => { p++; x += a[p]; return `p first moves to a[${p}], then ${a[p]} is added to x` }],
      ['(*p)++;', () => { a[p]++; return `a[${p}] becomes ${a[p]}; p does not move` }],
      ['*(p + 1) += *p;', () => { a[p + 1] += a[p]; return `a[${p + 1}] becomes ${a[p + 1]}` }],
      ['x += p[1] - *p;', () => { x += a[p + 1] - a[p]; return `adds a[${p + 1}] - a[${p}] = ${a[p + 1] - a[p]}` }],
      ['x += *p + 1;', () => { x += a[p] + 1; return `adds ${a[p]} + 1 = ${a[p] + 1}: \`*\` binds tighter than \`+\`` }],
      ['x += ++*p;', () => { a[p]++; x += a[p]; return `a[${p}] becomes ${a[p]}, and that value is added to x` }],
    ]
    let last = -1
    while (L.length < 5) {
      const i = r.int(0, O.length - 1)
      if (i === last || ((i === 0 || i === 1) && p > 2)) continue
      last = i
      L.push(O[i][0])
      const why = O[i][1]()
      log.push([k(O[i][0]), why, x])
    }
    const src = prog(`int a[] = {${a0.join(', ')}};\nint *p = a${p0 ? ` + ${p0}` : ''}, x = 0;\n${L.join('\n')}\nprintf("%d", x + *p);`)
    const out = x + a[p]
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: out, run: { src, out: String(out) },
      ap: 'Track three things after every statement: where p points, the array contents, and x. Postfix `++` binds tighter than `*`, so `*p++` moves the pointer, while `(*p)++` and `++*p` change the value.',
      con: ['Pointer arithmetic', 'Operator precedence'],
      an: { kind: 'array', cells: a0, label: 'a', pointers: [{ name: 'p', at: p0 }] },
      st: [['Start', `p points to a[${p0}] = ${a0[p0]} and x = 0.`], ['Execute the statements', tbl(['Statement', 'Effect', 'x after'], log)], ['Print', `p now points to a[${p}] = ${a[p]}, so the output is $${x} + ${a[p]} = ${out}$.`, { cells: a, pointers: [{ name: 'p', at: p }] }]],
      pit: ['`*p++` returns the old element and moves p; it does not change the element.'],
    }
  },
})
F({
  id: 'pds-swap-param', s, tp: 'c', m: 1, tpl: 'pds.cparam', w: 1.5, tags: ['pointers', 'parameter-passing', 'c-prog'], basis: ['cse-2025-1-cs-24', 'cse-2021-1-cs-39', 'cse-2016-1-cs-15'],
  gen(r) {
    const [x, y, z] = [r.int(2, 9), r.int(11, 19), r.int(21, 29)]
    const F_ = {
      f1: ['void f1(int *p, int *q) {\n    int *t = p;\n    p = q;\n    q = t;\n    *p = *p + 1;\n}', (m, a, b) => { m[b]++ }, 'swaps only its own copies of the pointers. After that, p points to the second variable, which is increased by 1'],
      f2: ['void f2(int *p, int *q) {\n    int t = *p;\n    *p = *q;\n    *q = t;\n}', (m, a, b) => { [m[a], m[b]] = [m[b], m[a]] }, 'swaps the values of the two variables'],
      f3: ['void f3(int p, int *q) {\n    p = p + 5;\n    *q = p;\n}', (m, a, b) => { m[b] = m[a] + 5 }, 'gets the first value by copy, so only the second variable changes: it becomes the first value plus 5'],
      f4: ['void f4(int *p, int q) {\n    *p = *p + q;\n    q = 0;\n}', (m, a, b) => { m[a] += m[b] }, 'adds the second value to the first variable; setting its own q to 0 has no effect outside'],
    }
    const by = { f1: ['&', '&'], f2: ['&', '&'], f3: ['', '&'], f4: ['&', ''] }
    const fs = r.sample(Object.keys(F_), 2)
    const v = ['a', 'b', 'c']
    const m = { a: x, b: y, c: z }
    const calls = fs.map((f) => { const [p, q] = r.sample(v, 2); return [f, p, q] })
    const log = calls.map(([f, p, q]) => { F_[f][1](m, p, q); return [k(`${f}(${by[f][0]}${p}, ${by[f][1]}${q})`), F_[f][2], `a = ${m.a}, b = ${m.b}, c = ${m.c}`] })
    const e = r.pick([['a + b - c', () => m.a + m.b - m.c], ['a - b + c', () => m.a - m.b + m.c], ['a + 2 * b + c', () => m.a + 2 * m.b + m.c]])
    const src = prog(`int a = ${x}, b = ${y}, c = ${z};\n${calls.map(([f, p, q]) => `${f}(${by[f][0]}${p}, ${by[f][1]}${q});`).join('\n')}\nprintf("%d", ${e[0]});`, [...fs].sort().map((f) => F_[f][0] + '\n').join(''))
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: e[1](), run: { src, out: String(e[1]()) },
      ap: 'C passes every argument by value. A function changes a caller\'s variable only by writing through a pointer to it; changing the pointer itself, or a copied integer, is invisible outside.',
      con: ['Call by value', 'Pointers as parameters'],
      st: [['Start', `a = ${x}, b = ${y}, c = ${z}`], ['Follow the calls', tbl(['Call', 'What the function does', 'Variables after'], log)], ['Evaluate the expression', `$${e[0].replace('*', '\\times').replace('a', m.a).replace('b', m.b).replace('c', m.c)} = ${e[1]()}$`]],
      pit: ['Swapping two pointer parameters does not swap the variables of the caller.'],
    }
  },
})
F({
  id: 'pds-static', s, tp: 'c', m: 1, tpl: 'pds.cscope', w: 1.5, tags: ['static-variable', 'scope', 'c-programming'], basis: ['cse-2023-cs-25', 'cse-2026-1-cs-24', 'cse-2019-cs-27'],
  gen(r) {
    const [x0, g0, inc] = [r.int(1, 5), r.int(2, 9), r.int(1, 3)]
    const n = r.int(3, 5)
    const V = r.bool()
    // f uses a static x, a global g shadowed inside main.
    let x = x0
    let g = g0
    let t = 0
    const rows = []
    for (let i = 1; i <= n; i++) { x += V ? i : inc; g += x; const ret = x + g; t += ret; rows.push([i, x, g, ret, t]) }
    const src = `#include <stdio.h>\nint g = ${g0};\nint f(int i) {\n    static int x = ${x0};\n    x = x + ${V ? 'i' : inc};\n    g = g + x;\n    return x + g;\n}\nint main() {\n    int i, t = 0, g = 100;\n    for (i = 1; i <= ${n}; i++)\n        t = t + f(i);\n    printf("%d", t + g);\n    return 0;\n}`
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: t + 100, run: { src, out: String(t + 100) },
      ap: 'A `static` local variable is initialised once and keeps its value between calls. The local `g` in `main` hides the global `g` only inside `main`.',
      con: ['Static storage', 'Scope and shadowing'],
      st: [['Which g is which', `${k('f')} uses the global g (starting at ${g0}). ${k('main')} has its own g, which stays 100.`], ['Trace the calls', tbl(['i', 'x (static)', 'global g', 'returned x + g', 't'], rows)], ['Output', `$${t} + 100 = ${t + 100}$`]],
      pit: [`x is not reset to ${x0} at each call.`, 'The g printed at the end is the local one of main.'],
    }
  },
})
F({
  id: 'pds-2d-addr', s, tp: 'arrays', m: 1, tpl: 'pds.cptr', w: 0.6, tags: ['arrays', 'row-major', 'address-calculation'], basis: ['cse-2021-2-cs-10', 'cse-2015-2-cs-32'],
  gen(r) {
    const [m, n, o] = [r.int(4, 10), r.int(5, 12), r.int(4, 9)]
    const three = r.bool()
    const w = r.pick([2, 4, 8])
    const b = r.pick([1000, 2000, 5000])
    const [i, j, l] = [r.int(1, m - 1), r.int(1, n - 1), r.int(1, o - 1)]
    const col = !three && r.bool()
    const v = three ? b + ((i * n + j) * o + l) * w : col ? b + (j * m + i) * w : b + (i * n + j) * w
    return {
      t: `An array is declared as ${k(three ? `A[${m}][${n}][${o}]` : `A[${m}][${n}]`)}, with all indices starting from 0. Each element takes ${w} bytes, the array starts at address ${b} and it is stored in ${col ? 'column' : 'row'}-major order. The address of ${k(three ? `A[${i}][${j}][${l}]` : `A[${i}][${j}]`)} is ______.`,
      nat: v,
      ap: 'Count how many elements are stored before the required one, multiply by the element size and add the base address.',
      con: [`${col ? 'Column' : 'Row'}-major order`, 'Address calculation'],
      st: [['Elements before it', three ? `$(${i} \\times ${n} + ${j}) \\times ${o} + ${l} = ${(i * n + j) * o + l}$` : col ? `${j} full columns of ${m} elements, then ${i} more: $${j} \\times ${m} + ${i} = ${j * m + i}$` : `${i} full rows of ${n} elements, then ${j} more: $${i} \\times ${n} + ${j} = ${i * n + j}$`], ['Address', `$${b} + ${(v - b) / w} \\times ${w} = ${v}$`]],
      pit: [col ? 'In column-major order multiply the column index by the number of rows.' : 'In row-major order multiply the row index by the number of columns, not rows.'],
    }
  },
})
F({
  id: 'pds-str-ptr', s, tp: 'c', m: 1, tpl: 'pds.cptr', w: 0.8, tags: ['strings', 'pointers', 'c-programming'], basis: ['cse-2024-2-cs-23', 'cse-2025-2-cs-9', 'cse-2017-1-cs-55'],
  gen(r) {
    const w = r.pick(['ALGORITHM', 'COMPILER', 'DATABASE', 'NETWORKS', 'PROCESSOR', 'AUTOMATA', 'POINTERS', 'KEYBOARD', 'SEMAPHORE'])
    const i = r.int(1, 3)
    const j = r.int(1, 3)
    const v = r.pick(['off', 'len', 'diff'])
    const n = w.length
    const e = { off: [`*(p + ${j}) - *p`, w.charCodeAt(i + j) - w.charCodeAt(i)], len: ['(int)strlen(p)', n - i], diff: [`(int)(strlen(p) + p[${j}] - s[${j}])`, n - i + w.charCodeAt(i + j) - w.charCodeAt(j)] }[v]
    const src = `#include <stdio.h>\n#include <string.h>\nint main() {\n    char s[] = "${w}";\n    char *p = s + ${i};\n    printf("%d", ${e[0]});\n    return 0;\n}`
    return {
      t: `Consider the following C program. Assume ASCII encoding.\n\n${code(src)}\n\n${ASK}`,
      nat: e[1], run: { src, out: String(e[1]) },
      ap: 'p points inside the string. Characters are small integers, so their difference is their distance in the alphabet.',
      con: ['Pointer into a string', 'Character arithmetic'],
      an: { kind: 'array', cells: [...w, '\\0'], label: 's', pointers: [{ name: 'p', at: i }] },
      st: [['Where p points', `${k(`s + ${i}`)} is the address of '${w[i]}', so p is the string "${w.slice(i)}".`], ['Evaluate', { off: `${k(`*(p + ${j})`)} is '${w[i + j]}' and ${k('*p')} is '${w[i]}': $${w.charCodeAt(i + j)} - ${w.charCodeAt(i)} = ${e[1]}$.`, len: `"${w.slice(i)}" has $${n} - ${i} = ${n - i}$ characters. The terminating null is not counted.`, diff: `${k('strlen(p)')} is ${n - i}; ${k(`p[${j}]`)} is '${w[i + j]}' (${w.charCodeAt(i + j)}) and ${k(`s[${j}]`)} is '${w[j]}' (${w.charCodeAt(j)}): $${n - i} + ${w.charCodeAt(i + j)} - ${w.charCodeAt(j)} = ${e[1]}$.` }[v]]],
      pit: [`${k(`p[${j}]`)} is ${j} places after p, not after s.`],
    }
  },
})

/* ── Recursion ── */
F({
  id: 'pds-rec-value', s, tp: 'recursion', m: 2, tpl: 'pds.recval', w: 1.3, tags: ['recursion', 'c-programming'], basis: ['cse-2026-1-cs-51', 'cse-2026-2-cs-51', 'cse-2025-1-cs-51', 'cse-2021-2-cs-49'],
  gen(r) {
    const [a, b, c] = [r.int(1, 3), r.int(1, 3), r.int(1, 5)]
    const V = [
      [`if (n <= 1) return ${c};\n    return f(n - 1) + ${a} * f(n - 2);`, (n, f) => (n <= 1 ? c : f(n - 1) + a * f(n - 2)), () => r.int(6, 8), [0, 1]],
      [`if (n < ${b + 1}) return n;\n    if (n % 2) return f(n / 2) + ${a};\n    return f(n - 1) + f(n / 2);`, (n, f) => (n < b + 1 ? n : n % 2 ? f(n >> 1) + a : f(n - 1) + f(n >> 1)), () => r.int(14, 40)],
      [`if (n == 0) return ${c};\n    return f(n / 3) * ${a + 1} + n % 3;`, (n, f) => (n === 0 ? c : f(Math.floor(n / 3)) * (a + 1) + (n % 3)), () => r.int(30, 200)],
      [`if (n > 20) return n - ${a + 2};\n    return f(f(n + ${a + 4}));`, (n, f) => (n > 20 ? n - (a + 2) : f(f(n + a + 4))), () => r.int(10, 18)],
      [`if (n <= 2) return ${c};\n    return f(n - 1) + f(n - 3 > 0 ? n - 3 : 0);`, (n, f) => (n <= 2 ? c : f(n - 1) + f(Math.max(0, n - 3))), () => r.int(7, 10)],
    ]
    const v = r.pick(V)
    const n = v[2]()
    const memo = new Map()
    let calls = 0
    const f = (x) => { calls++; const y = v[1](x, f); memo.set(x, y); return y }
    const ans = f(n)
    const cnt = calls <= 200 && r.bool(0.35)
    const src = `#include <stdio.h>\n${cnt ? 'int c = 0;\n' : ''}int f(int n) {\n    ${cnt ? 'c++;\n    ' : ''}${v[0]}\n}\nint main() {\n    ${cnt ? `f(${n});\n    printf("%d", c);` : `printf("%d", f(${n}));`}\n    return 0;\n}`
    const vals = [...memo].sort((x, y) => x[0] - y[0])
    const show = vals.length > 14 ? [...vals.slice(0, 6), ['…', '…'], ...vals.slice(-6)] : vals
    // Calls made by each argument, for the call-count variant.
    const cm = new Map()
    const cc = (x) => { if (cm.has(x)) return cm.get(x); let t = 1; v[1](x, (y) => { t += cc(y); return memo.get(y) }); cm.set(x, t); return t }
    if (cnt) cc(n)
    const cv = [...cm].sort((x, y) => x[0] - y[0])
    const cs = cv.length > 14 ? [...cv.slice(0, 6), ['…', '…'], ...cv.slice(-6)] : cv
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: cnt ? calls : ans, run: { src, out: String(cnt ? calls : ans) },
      ap: cnt ? 'Let $C(n)$ be the number of calls made by f(n), counting itself. It is 1 plus the calls made by each recursive call, so it can be tabulated like the function.' : 'Evaluate from the base case upwards and keep the values in a table, so that no subproblem is worked out twice.',
      con: ['Recursion', cnt ? 'Counting calls' : 'Bottom-up evaluation'],
      st: [['Base case', `The recursion stops as soon as the first condition holds.`], cnt ? ['Tabulate the number of calls', tbl(['n', 'calls made by f(n)'], cs)] : ['Tabulate the values needed', tbl(['n', 'f(n)'], show)], ['Output', cnt ? `f(${n}) makes **${calls}** calls in all, including the first one.` : `$f(${n}) = ${ans}$`]],
      pit: [cnt ? 'Count the first call and the calls that return at the base case too.' : 'In C, `/` on integers truncates.'],
    }
  },
})
F({
  id: 'pds-rec-array', s, tp: 'recursion', m: 2, tpl: 'pds.recval', w: 0.9, tags: ['recursion', 'arrays', 'c-programming'], basis: ['cse-2025-1-cs-51', 'cse-2021-1-cs-49'],
  gen(r) {
    const n = r.int(6, 8)
    const a = range(1, n).map(() => r.int(1, 25))
    const V = r.pick([
      ['if (n == 1) return a[0];\n    int x = f(a + 1, n - 1);\n    return a[0] > x ? a[0] - x : x - a[0];', (A) => A.reduceRight((x, y, i) => (i === A.length - 1 ? y : Math.abs(y - x)), 0), 'f(a, n) is the absolute difference between a[0] and the result for the rest of the array'],
      ['if (n == 0) return 0;\n    if (a[0] % 2) return a[0] + f(a + 1, n - 1);\n    return f(a + 1, n - 1) - a[0];', (A) => A.reduceRight((x, y) => (y % 2 ? y + x : x - y), 0), 'f(a, n) adds the odd elements and subtracts the even ones'],
      ['if (n <= 0) return 0;\n    int p = a[0] + f(a + 2, n - 2);\n    int q = f(a + 1, n - 1);\n    return p > q ? p : q;', (A) => { const d = Array(A.length + 2).fill(0); for (let i = A.length - 1; i >= 0; i--) d[i] = Math.max(A[i] + d[i + 2], d[i + 1]); return d[0] }, 'f(a, n) is the largest sum of elements no two of which are neighbours: p takes a[0] and skips a[1], q skips a[0]'],
    ])
    const suf = range(0, n - 1).map((i) => V[1](a.slice(i)))
    const src = `#include <stdio.h>\nint f(int a[], int n) {\n    ${V[0]}\n}\nint main() {\n    int a[] = {${a.join(', ')}};\n    printf("%d", f(a, ${n}));\n    return 0;\n}`
    return {
      t: `Consider the following C program.\n\n${code(src)}\n\n${ASK}`,
      nat: suf[0], run: { src, out: String(suf[0]) },
      ap: `Every call works on a suffix of the array. Compute the result for each suffix, starting from the right end.`,
      con: ['Recursion on arrays', 'Suffix evaluation'],
      an: { kind: 'array', cells: a.map((x, i) => ({ v: x, sub: String(suf[i]) })), label: 'a', caption: 'Under each element: the value of f on the suffix starting there' },
      st: [['What the function computes', `${V[2]}.`], ['Results for the suffixes, right to left', tbl(['Suffix starts at', 'a[i]', 'Result'], range(0, n - 1).reverse().map((i) => [`a[${i}]`, a[i], suf[i]]))], ['Output', `The call on the whole array returns **${suf[0]}**.`]],
    }
  },
})
F({
  id: 'pds-rec-print', s, tp: 'recursion', m: 1, tpl: 'pds.recout', w: 1.2, tags: ['recursion', 'output-order'], basis: ['cse-2024-1-cs-9', 'cse-2018-cs-45', 'cse-2020-cs-22'],
  gen(r) {
    const n = r.int(3, 5)
    const V = r.pick([
      ['f(n - 1);\n    printf("%d", n);\n    f(n - 2);', (x) => (x <= 0 ? '' : V0(x))],
      ['printf("%d", n);\n    f(n - 2);\n    f(n - 1);', null],
      ['f(n - 2);\n    f(n - 1);\n    printf("%d", n);', null],
      ['printf("%d", n);\n    f(n - 1);\n    printf("%d", n);', null],
    ])
    const parts = V[0].split('\n').map((x) => x.trim())
    const run = (x, ps = parts) => (x <= 0 ? '' : ps.map((p) => (p.startsWith('printf') ? String(x) : run(x - Number(p.match(/- (\d)/)[1]), ps))).join(''))
    const V0 = run
    const ans = run(n)
    const alts = [[...parts].reverse(), [parts[1], parts[0], parts[2]], [parts[0], parts[2], parts[1]], [parts[2], parts[0], parts[1]]].map((p) => run(n, p)).filter((x) => x !== ans)
    const w = [...new Set([...alts, [...ans].reverse().join(''), ans.slice(0, -1), ans + '1', ans.slice(1)])].filter((x) => x && x !== ans).slice(0, 3)
    const src = `#include <stdio.h>\nvoid f(int n) {\n    if (n <= 0) return;\n    ${V[0]}\n}\nint main() {\n    f(${n});\n    return 0;\n}`
    return {
      t: `What is the output of the following C program?\n\n${code(src)}`,
      mcq: { c: [k(ans), 'It follows the order of the print statement and the recursive calls in every activation.'], w: w.map((x) => [k(x), x.length === ans.length ? 'It has the right number of digits but the print and the recursive calls happen in a different order.' : 'It has the wrong number of digits: every call with n > 0 prints.']) },
      run: { src, out: ans },
      ap: 'Write $S(n)$ for the string printed by f(n). The body turns directly into an equation for $S(n)$.',
      con: ['Recursion', 'Order of output'],
      st: [['Equation for the output', `$S(n) = ${parts.map((p) => (p.startsWith('printf') ? 'n' : `S(n - ${p.match(/- (\d)/)[1]})`)).join(' \\cdot ')}$, and $S(n)$ is empty for $n \\le 0$.`], ['Build up from small n', tbl(['n', 'S(n)'], range(1, n).map((i) => [i, k(run(i))]))], ['Output', `$S(${n})$ is ${k(ans)}.`]],
      pit: ['Finish a recursive call completely, with everything it prints, before moving to the next statement.'],
    }
  },
})

/* ── Stacks and queues ── */
F({
  id: 'pds-postfix', s, tp: 'stacks-queues', m: 2, tpl: 'pds.sqtrace', tags: ['stack', 'postfix', 'expression-evaluation'], basis: ['cse-2015-3-cs-12', 'cse-2024-2-cs-38'],
  gen(r) {
    for (;;) {
      const gen = (d) => (d === 0 || (d < 3 && r.bool(0.25)) ? { v: r.int(1, 9) } : { o: r.pick(['+', '-', '*', '+', '*']), l: gen(d - 1), r: gen(d - 1) })
      const t = gen(3)
      const post = (x) => (x.o ? [...post(x.l), ...post(x.r), x.o] : [x.v])
      const p = post(t)
      if (p.length < 9 || p.length > 13) continue
      const st = []
      const rows = []
      let mx = 0
      for (const c of p) { if (typeof c === 'number') st.push(c); else { const b = st.pop(); const a = st.pop(); st.push(c === '+' ? a + b : c === '-' ? a - b : a * b) } mx = Math.max(mx, st.length); rows.push([c === '*' ? '×' : c, st.join(', ')]) }
      if (Math.abs(st[0]) > 500) continue
      const depth = r.bool(0.4)
      return {
        t: `The following postfix expression is evaluated using a stack. Every operand is a single digit.\n\n${k(p.join(' '))}\n\n${depth ? 'The maximum number of operands on the stack at any time during the evaluation is ______.' : 'The value of the expression is ______.'}`,
        nat: depth ? mx : st[0],
        ap: 'Scan from left to right. Push each operand; for an operator pop two values, apply it as (second popped) op (first popped), and push the result.',
        con: ['Postfix evaluation', 'Stack'],
        st: [['Trace the stack', tbl(['Symbol', 'Stack (top on the right)'], rows)], ['Read the answer', depth ? `The stack is fullest with **${mx}** operands.` : `One value is left: **${st[0]}**.`]],
        pit: ['For subtraction the order matters: the value popped first is the right operand.'],
        chk: () => { const inf = (x) => (x.o ? `(${inf(x.l)}${x.o}${inf(x.r)})` : x.v); return depth ? mx : Function(`return ${inf(t)}`)() },
      }
    }
  },
})
F({
  id: 'pds-stack-perm', s, tp: 'stacks-queues', m: 2, tpl: 'pds.sqtrace', tags: ['stack', 'stack-permutations'], basis: ['cse-2024-2-cs-38', 'cse-2026-2-cs-40'],
  gen(r) {
    const n = r.pick([5, 6])
    const cap = r.pick([3, 4])
    const ok = (p) => { const st = []; let nx = 1; for (const x of p) { while (nx <= x) { if (st.length === cap) return false; st.push(nx++) } if (st.at(-1) !== x) return false; st.pop() } return true }
    const good = []
    const bad = []
    const seen = new Set()
    for (let i = 0; i < 400; i++) { const p = r.shuffle(range(1, n)); const key = p.join(', '); if (seen.has(key)) continue; seen.add(key); (ok(p) ? good : bad).push(p) }
    const nT = r.int(1, 3)
    const why = (p) => {
      const st = []; let nx = 1
      for (const x of p) { while (nx <= x) { if (st.length === cap) return `To output ${x}, elements up to ${x} must be pushed, but the stack already holds ${st.join(', ')} and is full.`; st.push(nx++) } if (st.at(-1) !== x) return `When ${x} is wanted, ${st.at(-1)} lies above it on the stack.`; st.pop() }
      return 'Push up to each required element and pop it: every step is possible.'
    }
    const opts = [...r.sample(good, nT), ...r.sample(bad, 4 - nT)]
    return {
      t: `The integers 1, 2, …, ${n} are pushed in this order into an initially empty stack that can hold at most ${cap} elements. Pops may be done at any time between pushes, and each popped element is printed. Which of the following output sequences is/are possible?`,
      msq: opts.map((p) => [p.join(', '), ok(p), why(p)]),
      ap: 'Simulate greedily: before printing x, push everything up to x. If x is not on top, or the stack overflows, the sequence is impossible.',
      con: ['Stack permutations', 'Bounded stack'],
      st: [['Two ways to fail', `The needed element can be buried under another, or more than ${cap} elements may have to be on the stack.`], ['Test each sequence', opts.map((p) => `- ${p.join(', ')}: ${why(p)}`).join('\n')], ['Conclude', `${nT} of the four sequences ${nT > 1 ? 'are' : 'is'} possible.`]],
      sc: 'Without a size limit, a sequence is impossible exactly when it contains a pattern "large, small, middle" (…c…a…b… with a < b < c).',
    }
  },
})
F({
  id: 'pds-circ-queue', s, tp: 'stacks-queues', m: 1, tpl: 'pds.sqtrace', w: 0.8, tags: ['queue', 'circular-queue'], basis: ['cse-2012-cs-35', 'cse-2022-cs-52'],
  gen(r) {
    const n = r.pick([8, 10, 11, 16, 20])
    const f = r.int(0, n - 1)
    const [e, d] = [r.int(4, n - 3), r.int(1, 3)]
    const q0 = r.int(1, 2)
    const rear = (f + q0 + e - 1 + n * 5) % n
    const front = (f + d) % n
    const kind = r.pick(['rear', 'free', 'front'])
    const size = q0 + e - d
    if (q0 + e > n) return this.gen(r)
    const last0 = (f + q0 - 1) % n
    return {
      t: `A queue is implemented in a circular array ${k(`Q[0..${n - 1}]`)}. ${k('front')} is the index of the first element and ${k('rear')} is the index of the last element. At some point front = ${f} and rear = ${last0}. Then ${e} elements are inserted and ${d} element${d > 1 ? 's are' : ' is'} deleted, with no overflow. ${{ rear: `The value of ${k('rear')} is now ______.`, front: `The sum of the values of ${k('front')} and ${k('rear')} is now ______.`, free: 'The number of empty positions in the array is now ______.' }[kind]}`,
      nat: { rear, front: front + rear, free: n - size }[kind],
      ap: `Insertions move rear and deletions move front, both modulo ${n}.`,
      con: ['Circular queue', 'Modular indexing'],
      st: [['Elements at the start', `$(${last0} - ${f} + ${n}) \\bmod ${n} + 1 = ${q0}$`], ['After the operations', `rear $= (${last0} + ${e}) \\bmod ${n} = ${rear}$ and front $= (${f} + ${d}) \\bmod ${n} = ${front}$.`], ['Answer', { rear: `rear is **${rear}**.`, front: `$${front} + ${rear} = ${front + rear}$`, free: `The queue holds $${q0} + ${e} - ${d} = ${size}$ elements, so $${n} - ${size} = ${n - size}$ positions are empty.` }[kind]]],
      chk: () => { let [a, b, c] = [f, last0, q0]; for (let i = 0; i < e; i++) { b = (b + 1) % n; c++ } for (let i = 0; i < d; i++) { a = (a + 1) % n; c-- } return { rear: b, front: a + b, free: n - c }[kind] },
    }
  },
})
F({
  id: 'pds-two-stack-queue', s, tp: 'stacks-queues', m: 2, tpl: 'pds.sqimpl', tags: ['queue', 'stack', 'amortized-cost'], basis: ['cse-2022-cs-52', 'cse-2014-2-cs-41', 'cse-2025-2-cs-35'],
  gen(r) {
    for (;;) {
      const ops = []
      let sz = 0
      const L = r.int(9, 12)
      while (ops.length < L) { if (sz === 0 || r.bool(0.58)) { ops.push('E'); sz++ } else { ops.push('D'); sz-- } }
      let [a, b, push, pop] = [0, 0, 0, 0]
      const rows = []
      for (const o of ops) { if (o === 'E') { a++; push++ } else { if (!b) { push += a; pop += a; b = a; a = 0 } b--; pop++ } rows.push([o === 'E' ? 'enqueue' : 'dequeue', a, b, push, pop]) }
      if (ops.filter((x) => x === 'D').length < 3) continue
      const ask = r.bool()
      return {
        t: `A queue is implemented with two stacks S1 and S2, initially empty. ${k('enqueue(x)')} pushes x on S1. ${k('dequeue()')} pops from S2 if S2 is not empty; otherwise it first moves all the elements of S1 to S2, one pop and one push for each, and then pops from S2. The following operations are performed, where E is enqueue and D is dequeue:\n\n${ops.join(', ')}\n\nThe total number of ${ask ? 'push' : 'pop'} operations on the two stacks together is ______.`,
        nat: ask ? push : pop,
        ap: 'Track the sizes of the two stacks. Elements move from S1 to S2 only when a dequeue finds S2 empty.',
        con: ['Queue using two stacks', 'Amortised analysis'],
        st: [['Trace the sizes and counts', tbl(['Operation', '|S1|', '|S2|', 'pushes so far', 'pops so far'], rows)], ['Total', `**${ask ? push : pop}** ${ask ? 'push' : 'pop'} operations.`]],
        ver: 'Every element is pushed at most twice and popped at most twice, which is why each queue operation costs O(1) on average.',
      }
    }
  },
})

/* ── Linked lists ── */
F({
  id: 'pds-ll-trace', s, tp: 'linked-lists', m: 2, tpl: 'pds.llcode', tags: ['linked-lists', 'pointers', 'c-programming'], basis: ['cse-2025-1-cs-52', 'cse-2026-1-cs-29', 'cse-2021-2-cs-13'],
  gen(r) {
    const n = r.int(6, 8)
    const a = r.sample(range(1, 30), n)
    const V = r.pick([
      ['struct node *f(struct node *h) {\n    struct node *p = h, *t;\n    while (p != NULL && p->next != NULL) {\n        t = p->next;\n        p->next = t->next;\n        p = p->next;\n    }\n    return h;\n}', (x) => x.filter((_, i) => i % 2 === 0), 'Each pass unlinks the node after p and then moves p past it, so every second node (2nd, 4th, …) disappears'],
      ['struct node *f(struct node *h) {\n    struct node *p = NULL, *q = h, *t;\n    while (q != NULL) {\n        t = q->next;\n        q->next = p;\n        p = q;\n        q = t;\n    }\n    return p;\n}', (x) => [...x].reverse(), 'Each pass turns one link backwards, so the list is reversed'],
      ['struct node *f(struct node *h) {\n    struct node *p = h, *q = h;\n    int t;\n    while (q->next != NULL) q = q->next;\n    t = p->data;\n    p->data = q->data;\n    q->data = t;\n    return h->next;\n}', (x) => { const y = [...x]; [y[0], y[n - 1]] = [y[n - 1], y[0]]; return y.slice(1) }, 'q walks to the last node, the first and last data values are exchanged, and the list from the second node on is returned'],
      ['struct node *f(struct node *h) {\n    struct node *p = h;\n    int t;\n    while (p != NULL && p->next != NULL) {\n        t = p->data;\n        p->data = p->next->data;\n        p->next->data = t;\n        p = p->next->next;\n    }\n    return h;\n}', (x) => { const y = [...x]; for (let i = 0; i + 1 < n; i += 2) [y[i], y[i + 1]] = [y[i + 1], y[i]]; return y }, 'Data values are exchanged in pairs: 1st with 2nd, 3rd with 4th, and so on. A last unpaired node stays as it is'],
      ['struct node *f(struct node *h) {\n    struct node *p = h, *q = h;\n    while (q->next != NULL) q = q->next;\n    q->next = h;\n    p = h->next->next;\n    h = p->next;\n    p->next = NULL;\n    return h;\n}', (x) => [...x.slice(3), ...x.slice(0, 3)], 'The list is closed into a circle and cut after the third node, so it is rotated left by three places'],
    ])
    const out = V[1](a)
    const kk = r.int(2, Math.min(4, out.length))
    const ask = r.bool()
    const v = ask ? out.slice(0, 3).reduce((x, y, i) => x + (i + 1) * y, 0) : out[kk - 1]
    const main = `int main() {\n    int a[] = {${a.join(', ')}}, i;\n    struct node b[${n}], *h;\n    for (i = 0; i < ${n}; i++) { b[i].data = a[i]; b[i].next = i < ${n - 1} ? &b[i + 1] : NULL; }\n    h = f(&b[0]);\n    printf("%d", ${ask ? 'h->data + 2 * h->next->data + 3 * h->next->next->data' : `h${'->next'.repeat(kk - 1)}->data`});\n    return 0;\n}`
    return {
      t: `Consider the following C function on a singly linked list.\n\n${code(`struct node {\n    int data;\n    struct node *next;\n};\n${V[0]}`)}\n\nThe list ${a.join(' → ')} is passed to ${k('f')}, and the returned pointer is stored in ${k('h')}. The value of ${k(ask ? 'h->data + 2 * h->next->data + 3 * h->next->next->data' : `h${'->next'.repeat(kk - 1)}->data`)} is ______.`,
      nat: v, run: { src: `#include <stdio.h>\nstruct node { int data; struct node *next; };\n${V[0]}\n${main}`, out: String(v) },
      ap: 'Find what one pass of the loop does to the links or data, write the final list, and then read the required node.',
      con: ['Linked-list manipulation', 'Pointer tracing'],
      an: { kind: 'array', variant: 'linked', showIndex: false, cells: a, label: 'before' },
      st: [['What the function does', `${V[2]}.`], ['List after the call', out.join(' → '), { cells: out, label: 'after' }], ['Read the value', ask ? `$${out[0]} + 2 \\times ${out[1]} + 3 \\times ${out[2]} = ${v}$` : `h points to the first node of this list, so node number ${kk} holds **${v}**.`]],
    }
  },
})
pool({
  id: 'pds-pool-ll', s, tp: 'linked-lists', m: 1, tpl: 'pds.llcost', w: 1.2, tags: ['linked-lists', 'time-complexity'], basis: ['cse-2023-cs-3', 'cse-2022-cs-5', 'cse-2021-1-cs-25'],
  idea: 'Ask which node must be reached or changed. If the previous node is needed and no pointer leads to it, a singly linked list has to be scanned from the head.',
  items: [
    ['In a doubly linked list, a node can be deleted in $\\Theta(1)$ time when a pointer to it is given.', true, 'Its previous and next nodes are both directly reachable.'],
    ['In a singly linked list with only a head pointer, inserting a node at the end takes $\\Theta(n)$ time.', true, 'The last node must be found by walking the list.'],
    ['In a singly linked list with head and tail pointers, deleting the last node takes $\\Theta(1)$ time.', false, 'The node before the last must be found to become the new tail, and that needs a scan.'],
    ['In a circular singly linked list with only a pointer to the last node, a node can be inserted at the front in $\\Theta(1)$ time.', true, 'The first node is the one after the last, so both ends are at hand.'],
    ['Two singly linked lists with head and tail pointers can be concatenated in $\\Theta(1)$ time.', true, 'Link the tail of the first to the head of the second and update the tail.'],
    ['Binary search on a sorted singly linked list takes $\\Theta(\\log n)$ time.', false, 'Reaching the middle element itself takes linear time, so the total is $\\Theta(n)$.'],
    ['A singly linked list can be reversed in $\\Theta(n)$ time using $\\Theta(1)$ extra space.', true, 'Three pointers are enough to turn the links one by one.'],
    ['A queue can be implemented with a circular singly linked list and one pointer so that enqueue and dequeue both take $\\Theta(1)$ time.', true, 'Keep a pointer to the rear; the front is its next node.'],
    ['Finding whether a singly linked list contains a cycle needs $\\Omega(n)$ extra space.', false, 'Two pointers moving at different speeds detect a cycle with constant extra space.'],
    ['A stack can be implemented with a singly linked list so that push and pop both take $\\Theta(1)$ time.', true, 'Do both at the head of the list.'],
    ['Deleting the last node of a doubly linked list with a tail pointer takes $\\Theta(1)$ time.', true, 'The previous pointer of the tail gives the new tail directly.'],
    ['In a sorted singly linked list the largest element can always be found in $\\Theta(1)$ time from the head pointer.', false, 'In ascending order it is at the far end, which takes a full walk without a tail pointer.'],
  ],
})

/* ── Trees ── */
const bstIns = (t, v) => { if (!t) return { v }; if (v < t.v) t.l = bstIns(t.l, v); else t.r = bstIns(t.r, v); return t }
const H = (t) => (t ? 1 + Math.max(H(t.l), H(t.r)) : -1)
const pre = (t) => (t ? [t.v, ...pre(t.l), ...pre(t.r)] : [])
const ino = (t) => (t ? [...ino(t.l), t.v, ...ino(t.r)] : [])
const post = (t) => (t ? [...post(t.l), ...post(t.r), t.v] : [])
const lvl = (t) => { const q = [t]; const o = []; while (q.length) { const x = q.shift(); if (!x) continue; o.push(x.v); q.push(x.l, x.r) } return o }
const size = (t) => (t ? 1 + size(t.l) + size(t.r) : 0)

F({
  id: 'pds-bst-trav', s, tp: 'bst', m: 2, tpl: 'pds.bsttrav', w: 1.6, tags: ['bst', 'tree-traversal', 'postorder'], basis: ['cse-2026-1-cs-52', 'cse-2024-2-cs-29', 'cse-2020-cs-41'],
  gen(r) {
    const n = r.int(9, 11)
    let t = null
    const keys = r.sample(range(10, 95), n)
    for (const x of keys) t = bstIns(t, x)
    if (H(t) < 3 || H(t) > 5) return this.gen(r)
    const from = r.pick(['preorder', 'postorder'])
    const to = from === 'preorder' ? r.pick(['postorder', 'level-order']) : r.pick(['preorder', 'level-order'])
    const g = { preorder: pre, postorder: post, 'level-order': lvl }
    const A = g[from](t)
    const B = g[to](t)
    const x = r.pick(B.slice(1, -1))
    return {
      t: `The ${from} traversal of a binary search tree T is\n\n${A.join(', ')}\n\nThe position of the element ${x} in the ${to} traversal of T is ______. (Positions start from 1.)`,
      nat: B.indexOf(x) + 1,
      ap: `The ${from} sequence alone fixes a BST, because its inorder sequence is the sorted order. ${from === 'preorder' ? 'The first element is the root; smaller elements form the left subtree and larger ones the right.' : 'The last element is the root; smaller elements form the left subtree and larger ones the right.'}`,
      con: ['BST reconstruction', 'Tree traversals'],
      an: { kind: 'tree', root: treeScene(t) },
      st: [['Split at the root', `The root is ${t.v}. Left subtree: ${ino(t.l).join(', ') || 'empty'}. Right subtree: ${ino(t.r).join(', ') || 'empty'}.`], ['Repeat inside each part', 'Doing the same for every subtree gives the tree shown.'], [`Write the ${to} traversal`, B.map((y) => (y === x ? `**${y}**` : y)).join(', ')], ['Find the position', `${x} is at position **${B.indexOf(x) + 1}**.`]],
      ver: `The inorder traversal of the tree is ${ino(t).join(', ')}, which is sorted.`,
    }
  },
})
F({
  id: 'pds-bst-insert', s, tp: 'bst', m: 1, tpl: 'pds.bstins', w: 1.4, tags: ['bst', 'insertion', 'height'], basis: ['cse-2025-2-cs-25', 'cse-2026-1-cs-30'],
  gen(r) {
    const keys = r.sample(range(1, 80), r.int(8, 10))
    let t = null
    for (const x of keys) t = bstIns(t, x)
    const dep = (q, x, d = 0) => (q.v === x ? d : dep(x < q.v ? q.l : q.r, x, d + 1))
    const leaves = (q) => (q ? (q.l || q.r ? leaves(q.l) + leaves(q.r) : 1) : 0)
    const last = keys.at(-1)
    const ask = r.pick([['The height of the tree (the number of edges on the longest path from the root to a leaf) is ______.', H(t), `The deepest node is ${H(t)} edges below the root.`], [`The number of key comparisons made while searching for ${last} (comparing with each node on the way, including the node that contains it) is ______.`, dep(t, last) + 1, `The search visits ${dep(t, last) + 1} nodes on the way to ${last}.`], ['The number of leaf nodes in the tree is ______.', leaves(t), `Nodes without children: ${(function f(q) { return q ? (q.l || q.r ? [...f(q.l), ...f(q.r)] : [q.v]) : [] })(t).join(', ')}.`]])
    return {
      t: `The keys ${keys.join(', ')} are inserted, in this order, into an initially empty binary search tree. ${ask[0]}`,
      nat: ask[1],
      ap: 'Insert the keys one at a time: go left for smaller, right for larger, until an empty place is found.',
      con: ['BST insertion', 'Height and depth'],
      an: { kind: 'tree', root: treeScene(t) },
      st: [['Place the keys', keys.slice(1).map((x) => { const p = (function f(q, y, par) { return q.v === y ? par : f(y < q.v ? q.l : q.r, y, q) })(t, x, null); return `- ${x} becomes the ${x < p.v ? 'left' : 'right'} child of ${p.v}` }).join('\n')], ['Read the answer', ask[2]]],
      pit: ['Height here counts edges. Counting nodes gives one more.'],
      ver: `The inorder traversal is ${ino(t).join(', ')}, which is sorted.`,
    }
  },
})
F({
  id: 'pds-bst-count', s, tp: 'bst', m: 2, tpl: 'pds.bstins', w: 0.9, tags: ['bst', 'counting', 'insertion-order'], basis: ['cse-2026-1-cs-30', 'cse-2021-1-cs-10'],
  gen(r) {
    const n = r.int(6, 8)
    let t = null
    for (const x of r.shuffle(range(1, n))) t = bstIns(t, x)
    const ways = (q) => (q ? C(size(q.l) + size(q.r), size(q.l)) * ways(q.l) * ways(q.r) : 1)
    const w = ways(t)
    if (w < 6 || w > 400) return this.gen(r)
    const rows = []
    const go = (q) => { if (!q) return; const [a, b] = [size(q.l), size(q.r)]; if (a && b) rows.push(`- At ${q.v}: left subtree has ${a}, right has ${b}, so $\\binom{${a + b}}{${a}} = ${C(a + b, a)}$ interleavings`); go(q.l); go(q.r) }
    go(t)
    return {
      t: `The keys ${range(1, n).join(', ')} are inserted into an initially empty binary search tree. The number of different insertion orders that produce the binary search tree whose preorder traversal is ${pre(t).join(', ')} is ______.`,
      nat: w,
      ap: 'The root must come first. After it, the keys of the left and right subtrees can be interleaved in any way, as long as each subtree has a valid order of its own.',
      con: ['BST insertion orders', 'Interleavings'],
      an: { kind: 'tree', root: treeScene(t) },
      st: [['Recurrence', '$$W(T) = \\binom{|L| + |R|}{|L|} \\cdot W(L) \\cdot W(R)$$'], ['Factors at the nodes with two children', rows.join('\n')], ['Multiply', `The number of orders is **${w}**.`]],
      pit: ['The order inside one subtree must keep each parent before its children, so not all permutations are allowed.'],
      chk: () => { const key = pre(t).join(); let c = 0; const go2 = (xs, rest) => { if (!rest.length) { let q = null; for (const x of xs) q = bstIns(q, x); if (pre(q).join() === key) c++; return } rest.forEach((x, i) => { if (xs.length === 0 && x !== t.v) return; go2([...xs, x], rest.filter((_, j) => j !== i)) }) }; if (n <= 7) { go2([], range(1, n)); return c } return w },
    }
  },
})
F({
  id: 'pds-tree-count', s, tp: 'trees', m: 1, tpl: 'pds.treecount', w: 1.3, tags: ['binary-trees', 'full-binary-tree', 'height'], basis: ['cse-2026-1-cs-23', 'cse-2025-2-cs-3', 'cse-2021-2-cs-16'],
  gen(r) {
    const K = r.int(3, 5)
    const i = r.int(8, 30)
    const n1 = r.int(3, 12)
    const lf = r.int(6, 25)
    const h = r.int(5, 9)
    const V = r.pick([
      [`In a rooted tree every internal node has exactly ${K} children. If the tree has ${i} internal nodes, the number of leaves is ______.`, i * (K - 1) + 1, `There are $${K} \\times ${i} = ${K * i}$ children, and every node except the root is a child, so there are ${K * i + 1} nodes in all.`, `$${K * i + 1} - ${i} = ${i * (K - 1) + 1}$ leaves.`],
      [`A binary tree has ${lf} leaves and ${n1} nodes with exactly one child. The total number of nodes in the tree is ______.`, 2 * lf - 1 + n1, `In any binary tree the number of nodes with two children is one less than the number of leaves: $${lf} - 1 = ${lf - 1}$.`, `$${lf} + ${lf - 1} + ${n1} = ${2 * lf - 1 + n1}$ nodes.`],
      [`The height of a binary tree is the number of edges on the longest path from the root to a leaf. The minimum number of nodes in an AVL tree of height ${h} is ______.`, (function f(x) { return x < 0 ? 0 : x === 0 ? 1 : 1 + f(x - 1) + f(x - 2) })(h), 'The sparsest AVL tree of height $h$ has subtrees of heights $h - 1$ and $h - 2$: $N(h) = N(h-1) + N(h-2) + 1$, with $N(0) = 1$ and $N(1) = 2$.', `The values are ${range(0, h).map((x) => (function f(y) { return y < 0 ? 0 : y === 0 ? 1 : 1 + f(y - 1) + f(y - 2) })(x)).join(', ')}.`],
      [`The height of a binary tree is the number of edges on the longest path from the root to a leaf. Every node of a binary tree with ${2 * lf + 1} nodes has either zero or two children. The difference between the maximum and the minimum possible height of the tree is ______.`, lf - (Math.ceil(Math.log2(2 * lf + 2)) - 1), `Tallest: each level below the root has two nodes, so the height is $(${2 * lf + 1} - 1)/2 = ${lf}$.`, `Shortest: fill the levels, height $\\lceil \\log_2(${2 * lf + 2}) \\rceil - 1 = ${Math.ceil(Math.log2(2 * lf + 2)) - 1}$. The difference is $${lf} - ${Math.ceil(Math.log2(2 * lf + 2)) - 1} = ${lf - (Math.ceil(Math.log2(2 * lf + 2)) - 1)}$.`],
      [`The height of a binary tree is the number of edges on the longest path from the root to a leaf. The number of structurally different binary trees with ${r.pick([4, 5, 6])} nodes is ______.`, 0, '', ''],
    ])
    if (!V[1]) { const m = Number(V[0].match(/with (\d) nodes/)[1]); V[0] = `The number of structurally different binary trees with ${m} unlabelled nodes is ______.`; V[1] = C(2 * m, m) / (m + 1); V[2] = 'The root uses one node, and the rest are divided between the left and right subtrees. This gives the Catalan numbers.'; V[3] = `$$\\frac{1}{${m + 1}}\\binom{${2 * m}}{${m}} = ${V[1]}$$` }
    return { t: V[0], nat: V[1], ap: 'Count edges or children in two ways: every node except the root is the child of exactly one node.', con: ['Tree counting identities'], st: [['Set up the relation', V[2]], ['Compute', V[3]]], pit: ['Check whether height is defined with edges or with nodes; the two differ by one.'] }
  },
})
F({
  id: 'pds-tree-trav2', s, tp: 'trees', m: 1, tpl: 'pds.treetrav', w: 1.3, tags: ['tree-traversals', 'binary-trees'], basis: ['cse-2023-cs-37', 'cse-2026-2-cs-2'],
  gen(r) {
    const n = r.int(7, 8)
    const L = 'ABCDEFGH'.slice(0, n)
    const mk = (xs) => { if (!xs.length) return null; const i = r.int(0, xs.length - 1); return { v: xs[i], l: mk(xs.slice(0, i)), r: mk(xs.slice(i + 1)) } }
    const t = mk(r.shuffle([...L]))
    if (H(t) > 4 || H(t) < 2) return this.gen(r)
    const from = r.bool() ? 'preorder' : 'postorder'
    const tgt = from === 'preorder' ? 'postorder' : 'preorder'
    const g = { preorder: pre, postorder: post }
    const ans = g[tgt](t)
    const w = [[...g[from](t)].reverse(), (function f(q) { return q ? (tgt === 'postorder' ? [...f(q.r), ...f(q.l), q.v] : [q.v, ...f(q.r), ...f(q.l)]) : [] })(t), lvl(t), [...ans].reverse()].map((x) => x.join(' ')).filter((x) => x !== ans.join(' '))
    const why = ['This is only the given sequence written backwards.', 'This visits the right subtree before the left one.', 'This is the level-order traversal.', 'This is the correct sequence in reverse.']
    const W = [[...g[from](t)].reverse(), (function f(q) { return q ? (tgt === 'postorder' ? [...f(q.r), ...f(q.l), q.v] : [q.v, ...f(q.r), ...f(q.l)]) : [] })(t), lvl(t), [...ans].reverse()].map((x, i) => [x.join(' '), why[i]]).filter((x) => w.includes(x[0]))
    return {
      t: `The inorder traversal of a binary tree is ${ino(t).join(' ')} and its ${from} traversal is ${g[from](t).join(' ')}. Which one of the following is its ${tgt} traversal?`,
      mcq: { c: [ans.join(' '), 'It is read from the unique tree that has the two given traversals.'], w: W },
      ap: `The ${from} sequence gives the root (${from === 'preorder' ? 'first' : 'last'} element), and the inorder sequence tells which nodes are on its left and right. Repeat for each subtree.`,
      con: ['Tree reconstruction', 'Traversals'],
      an: { kind: 'tree', root: treeScene(t) },
      st: [['Root and split', `Root ${t.v}; inorder puts {${ino(t.l).join(', ')}} on the left and {${ino(t.r).join(', ')}} on the right.`], ['Recurse', 'Applying the same rule inside each part gives the tree shown.'], [`Read the ${tgt} traversal`, ans.join(' ')]],
      pit: ['Preorder and postorder together do not always fix a binary tree; inorder is needed to separate left from right.'],
    }
  },
})
F({
  id: 'pds-treefun', s, tp: 'trees', m: 2, tpl: 'pds.treefun', w: 1.2, tags: ['binary-tree', 'recursion', 'c-programming'], basis: ['cse-2023-cs-37', 'cse-2021-1-cs-10'],
  gen(r) {
    let t = null
    for (const x of r.sample(range(1, 30), r.int(8, 10))) t = bstIns(t, x)
    if (H(t) < 3 || H(t) > 5) return this.gen(r)
    const V = r.pick([
      ['if (t == NULL) return 0;\n    if (t->left == NULL && t->right == NULL) return t->val;\n    return f(t->left) + f(t->right);', (q) => (q ? (!q.l && !q.r ? q.v : V_(q.l) + V_(q.r)) : 0), 'returns the sum of the values in the leaves'],
      ['if (t == NULL) return 0;\n    int a = f(t->left), b = f(t->right);\n    return t->val + (a > b ? a : b);', (q) => (q ? q.v + Math.max(V_(q.l), V_(q.r)) : 0), 'returns the largest sum of values on a path from t down to a leaf'],
      ['if (t == NULL) return 0;\n    if ((t->left == NULL) != (t->right == NULL))\n        return 1 + f(t->left) + f(t->right);\n    return f(t->left) + f(t->right);', (q) => (q ? (!q.l !== !q.r ? 1 : 0) + V_(q.l) + V_(q.r) : 0), 'counts the nodes that have exactly one child'],
      ['if (t == NULL) return 0;\n    return t->val - f(t->left) - f(t->right);', (q) => (q ? q.v - V_(q.l) - V_(q.r) : 0), 'adds the values at even depth and subtracts those at odd depth, since every level changes the sign'],
    ])
    function V_(q) { return V[1](q) }
    const ans = V_(t)
    let id = 0
    const decl = []
    const mk = (q) => { if (!q) return 'NULL'; const l = mk(q.l); const rr = mk(q.r); const nm = `n${id++}`; decl.push(`struct node ${nm} = {${q.v}, ${l}, ${rr}};`); return `&${nm}` }
    const root = mk(t)
    const src = `struct node {\n    int val;\n    struct node *left, *right;\n};\nint f(struct node *t) {\n    ${V[0]}\n}`
    return {
      t: `Consider the following C function and the binary tree shown in the figure.\n\n${code(src)}\n\nThe value returned by ${k('f')} when it is called with a pointer to the root of the tree is ______.`,
      nat: ans, fig: treeFig(t, `Binary tree with root ${t.v}; preorder ${pre(t).join(', ')}; inorder ${ino(t).join(', ')}`),
      run: { src: `#include <stdio.h>\n${src}\nint main() {\n    ${decl.join('\n    ')}\n    printf("%d", f(${root}));\n    return 0;\n}`, out: String(ans) },
      ap: 'State in words what the function returns for a subtree, then evaluate it from the leaves upwards.',
      con: ['Recursion on trees'],
      an: { kind: 'tree', root: (function f(q) { return q ? { label: q.v, sub: String(V_(q)), ...(q.l || q.r ? { children: [q.l ? f(q.l) : null, q.r ? f(q.r) : null] } : {}) } : null })(t), caption: 'Under each node: the value returned for its subtree' },
      st: [['Meaning of the function', `It ${V[2]}.`], ['Values from the bottom up', tbl(['Node', 'Value returned'], post(t).map((v) => [v, V_((function g(q) { return !q ? null : q.v === v ? q : g(v < q.v ? q.l : q.r) })(t))]))], ['Result', `The call on the root ${t.v} returns **${ans}**.`]],
    }
  },
})

/* ── Heaps ── */
const sift = (a, i, n, log) => { for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < n && a[c] > a[m]) m = c; if (m === i) return; [a[i], a[m]] = [a[m], a[i]]; log?.push(`swap ${a[i]} and ${a[m]}`); i = m } }
F({
  id: 'pds-heap-ops', s, tp: 'heaps', m: 2, tpl: 'pds.heapops', w: 1.5, tags: ['heap', 'max-heap', 'build-heap'], basis: ['cse-2024-1-cs-31', 'cse-2023-cs-36', 'cse-2021-2-cs-2'],
  gen(r) {
    const n = r.int(8, 10)
    const a = r.sample(range(5, 99), n)
    const build = r.bool()
    const log = []
    const b = [...a]
    for (let i = (n >> 1) - 1; i >= 0; i--) { const l = []; const x = b[i]; sift(b, i, n, l); log.push([`position ${i + 1} (${x})`, l.length ? l.join(', ') : 'already in place']) }
    const heap = [...b]
    const S = (x) => x.join(', ')
    const ins = (() => { const h = []; for (const x of a) { h.push(x); let i = h.length - 1; while (i && h[(i - 1) >> 1] < h[i]) { [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]; i = (i - 1) >> 1 } } return h })()
    if (build) {
      const w = [[S(ins), 'This is the heap obtained by inserting the keys one at a time, which is a different procedure.'], [S([...a].sort((x, y) => y - x)), 'This is the array sorted in descending order. It is a max-heap, but not the one build-heap produces.'], [S((() => { const c = [...a]; for (let i = 0; i < n >> 1; i++) sift(c, i, n); return c })()), 'This sifts down from the root towards the leaves, which does not even guarantee a heap.'], [S((() => { const c = [...heap]; [c[1], c[2]] = [c[2], c[1]]; return c })()), 'Positions 2 and 3 are interchanged.'], [S((() => { const c = [...heap]; [c[n - 1], c[n - 2]] = [c[n - 2], c[n - 1]]; return c })()), 'The last two positions are interchanged.']]
      return {
        t: `The array [${S(a)}] is converted into a max-heap in place using the linear-time build-heap procedure, which sifts down the internal nodes from the last one to the root. Which one of the following is the resulting array?`,
        mcq: { c: [S(heap), 'It results from sifting down each internal node in turn, the last one first.'], w },
        ap: `Internal nodes are at positions 1 to $\\lfloor ${n}/2 \\rfloor = ${n >> 1}$. Sift each one down, starting from position ${n >> 1}, always exchanging with the larger child.`,
        con: ['Build-heap', 'Sift-down'],
        an: { kind: 'tree', root: (function f(i) { return i < n ? { label: heap[i], ...(2 * i + 1 < n ? { children: [f(2 * i + 1), ...(2 * i + 2 < n ? [f(2 * i + 2)] : [])] } : {}) } : null })(0), title: 'Resulting max-heap' },
        st: [['Sift down each internal node', tbl(['Node', 'Exchanges'], log)], ['Resulting array', S(heap)], ['Check the heap property', 'Every parent at position $i$ is larger than its children at $2i$ and $2i + 1$.']],
      }
    }
    const h2 = [...heap]
    const d = r.int(1, 2)
    const steps = []
    for (let i = 0; i < d; i++) { const x = h2[0]; const y = h2.pop(); const l = []; h2[0] = y; sift(h2, 0, h2.length, l); steps.push([`Deletion ${i + 1}: remove ${x}`, `Move the last key ${y} to the root, then ${l.length ? l.join(', ') : 'nothing moves'}. Array: ${S(h2)}.`]) }
    const srt = [...a].sort((x, y) => y - x)
    const w = [[S(heap.slice(d)), 'This simply removes the first entries and shifts the array; the heap shape is lost.'], [S(srt.slice(d)), 'This is the remaining keys in descending order, not what sift-down produces.'], [S((() => { const c = [...h2]; [c[1], c[2]] = [c[2], c[1]]; return c })()), 'The two children of the root are interchanged.'], [S((() => { const c = [...h2]; const i = c.length - 1; [c[i], c[i - 1]] = [c[i - 1], c[i]]; return c })()), 'The last two entries are interchanged.'], [S((() => { const c = [...h2]; [c[3], c[1]] = [c[1], c[3]]; return c })()), 'Position 2 holds a key smaller than its child.']]
    return {
      t: `A max-heap is stored in the array [${S(heap)}]. After ${d === 1 ? 'one delete-max operation' : 'two delete-max operations'}, which one of the following is the content of the array?`,
      mcq: { c: [S(h2), 'It follows from moving the last key to the root and sifting it down.'], w },
      ap: 'Delete-max replaces the root with the last key, shortens the array by one, and sifts the new root down, always exchanging with the larger child.',
      con: ['Delete-max', 'Sift-down'],
      an: { kind: 'tree', root: (function f(i) { return i < h2.length ? { label: h2[i], ...(2 * i + 1 < h2.length ? { children: [f(2 * i + 1), ...(2 * i + 2 < h2.length ? [f(2 * i + 2)] : [])] } : {}) } : null })(0), title: 'Heap after the operations' },
      st: [...steps, ['Result', S(h2)]],
      pit: ['Exchange with the larger of the two children, or the heap property breaks.'],
    }
  },
})
F({
  id: 'pds-heap-idx', s, tp: 'heaps', m: 1, tpl: 'pds.heapidx', w: 1.5, tags: ['heap', 'leaf-nodes', 'array-representation'], basis: ['cse-2026-1-cs-13', 'cse-2024-1-cs-33', 'cse-2025-1-cs-25', 'cse-2022-cs-18'],
  gen(r) {
    const n = r.int(40, 1200)
    const h = Math.floor(Math.log2(n))
    const kk = r.int(3, 5)
    const V = r.pick([
      [`A binary min-heap with ${n} distinct elements is stored in an array whose index starts from 1. The number of different positions at which the largest element can be is ______.`, n - Math.floor(n / 2), 'The largest element has no smaller-or-equal descendants, so it must be a leaf, and any leaf is possible.', `The leaves are at positions $\\lfloor ${n}/2 \\rfloor + 1 = ${Math.floor(n / 2) + 1}$ to ${n}: ${n - Math.floor(n / 2)} positions.`],
      [`The height of a tree is the number of edges on the longest path from the root to a leaf. The height of a binary heap with ${n} elements is ______.`, h, 'A heap is a complete binary tree: levels 0 to $h - 1$ are full.', `$2^{${h}} = ${2 ** h} \\le ${n} < ${2 ** (h + 1)} = 2^{${h + 1}}$, so the height is $\\lfloor \\log_2 ${n} \\rfloor = ${h}$.`],
      [`A binary max-heap with ${n} distinct elements is stored in an array whose index starts from 1. The number of different positions at which the element of rank ${kk} (the ${{ 3: 'third', 4: 'fourth', 5: 'fifth' }[kk]} largest) can be is ______.`, 2 ** kk - 2, `The element of rank ${kk} has at least as many larger elements as ancestors, so its depth is at most ${kk - 1}. It is never the root.`, `Depths 1 to ${kk - 1} have $${range(1, kk - 1).map((x) => 2 ** x).join(' + ')} = ${2 ** kk - 2}$ positions, and each one is possible.`],
      [`A binary heap with ${n} elements is stored in an array whose index starts from 1. The number of nodes on the last level of the heap is ______.`, n - (2 ** h - 1), `All levels except the last are full, and the last level is level ${h}, because $2^{${h}} \\le ${n} < 2^{${h + 1}}$.`, `The levels above it hold $2^{${h}} - 1 = ${2 ** h - 1}$ nodes, so the last level has $${n} - ${2 ** h - 1} = ${n - 2 ** h + 1}$.`],
    ])
    return {
      t: V[0], nat: V[1],
      ap: 'A binary heap is a complete binary tree: node $i$ has children $2i$ and $2i + 1$, and nodes after $\\lfloor n/2 \\rfloor$ are leaves.',
      con: ['Complete binary tree', 'Heap order'],
      st: [['Use the shape', V[2]], ['Count', V[3]]],
    }
  },
})
pool({
  id: 'pds-pool-bst', s, tp: 'bst', m: 1, tpl: 'pds.bstfacts', w: 1.3, tags: ['bst', 'avl', 'heap', 'time-complexity'], basis: ['cse-2025-1-cs-16', 'cse-2021-1-cs-10', 'cse-2026-2-cs-39'],
  idea: 'The cost of a search-tree operation is the height of the tree: up to $n - 1$ for a plain BST, $\\Theta(\\log n)$ for an AVL tree. A heap orders only parent and child.',
  items: [
    ['The inorder traversal of a binary search tree lists the keys in sorted order.', true, 'Left subtree, node, right subtree is exactly smaller, equal, larger.'],
    ['The worst-case time to search in a binary search tree with $n$ nodes is $\\Theta(\\log n)$.', false, 'The tree can be a chain of height $n - 1$, so it is $\\Theta(n)$.'],
    ['Finding the maximum in an AVL tree with $n$ keys takes $O(\\log n)$ time.', true, 'Follow right children from the root; the height is $O(\\log n)$.'],
    ['An AVL insertion needs at most one single or double rotation.', true, 'After that rotation the subtree has its old height, so nothing above it changes.'],
    ['Deleting a key from an AVL tree needs at most one rotation.', false, 'A rotation can shorten the subtree, so rotations may be needed at $O(\\log n)$ ancestors.'],
    ['The preorder traversal alone is enough to rebuild a binary search tree with distinct keys.', true, 'The sorted order gives the inorder traversal for free.'],
    ['In a max-heap, the second largest element is always a child of the root.', true, 'Only the root is larger, so the parent of the second largest element must be the root.'],
    ['Searching for an arbitrary key in a binary min-heap with $n$ elements takes $O(\\log n)$ time in the worst case.', false, 'Heap order does not tell which subtree holds a key, so it takes $\\Theta(n)$.'],
    ['A max-heap can be built from an unsorted array of $n$ elements in $O(n)$ time.', true, 'Sifting down from the last internal node costs $\\sum h \\cdot n/2^{h+1} = O(n)$.'],
    ['A binary search tree on $n$ keys can always be built with $o(n \\log n)$ comparisons.', false, 'Its inorder traversal would then sort faster than the $\\Omega(n \\log n)$ comparison bound.'],
    ['The smallest element of a max-heap is always in a leaf.', true, 'An internal node has a child smaller than itself.'],
    ['The inorder successor of a node that has a right child has no left child.', true, 'It is the leftmost node of the right subtree.'],
    ['Every binary search tree with $n$ nodes has height at least $\\lfloor \\log_2 n \\rfloor$.', true, 'A tree of height $h$ has at most $2^{h+1} - 1$ nodes.'],
    ['Inserting the same set of keys in any order gives the same binary search tree.', false, 'The first key becomes the root, so the shape depends on the order.'],
  ],
})
pool({
  id: 'pds-pool-cmem', s, tp: 'c', m: 1, tpl: 'pds.cmem', w: 1.3, tags: ['c-runtime', 'storage-classes', 'memory-leak'], basis: ['cse-2026-2-cs-7', 'cse-2026-2-cs-9'],
  idea: 'Know where each kind of C variable lives, how long it lives and who may refer to it.',
  items: [
    ['A static local variable is stored in the same memory region as global variables.', true, 'Its lifetime is the whole program, so it is not on the stack.'],
    ['Memory obtained with `malloc` is released automatically when the function that called it returns.', false, 'It stays allocated until `free` is called or the program ends.'],
    ['Returning the address of an automatic local variable and using it in the caller is undefined behaviour.', true, 'The variable no longer exists after the function returns.'],
    ['An uninitialised global `int` variable has the value 0.', true, 'Objects with static storage duration are zero-initialised.'],
    ['An uninitialised automatic `int` variable has the value 0.', false, 'Its value is indeterminate.'],
    ['When an array is passed to a function in C, a copy of the whole array is made.', false, 'Only the address of the first element is passed.'],
    ['When a structure is passed by value, changes made to it in the function do not affect the caller\'s structure.', true, 'The function works on its own copy.'],
    ['`sizeof` applied to an array parameter inside a function gives the size of a pointer.', true, 'The parameter is really a pointer to the first element.'],
    ['In `a[i]` and `*(a + i)`, the two expressions mean the same thing for an `int` array `a`.', true, 'The C standard defines `a[i]` as `*(a + i)`.'],
    ['The scope of a `static` function in C is limited to the file in which it is defined.', true, 'It has internal linkage.'],
    ['Losing the only pointer to a block obtained with `malloc` before calling `free` causes a memory leak.', true, 'The block can no longer be used or released.'],
    ['Local variables of a recursive function are shared by all of its active calls.', false, 'Each call has its own activation record, unless the variable is static.'],
  ],
})
F({
  id: 'pds-creason', s, tp: 'c', m: 2, tpl: 'pds.creason', w: 1.3, tags: ['c-programming', 'loop-invariant', 'program-logic'], basis: ['cse-2024-2-cs-32', 'cse-2021-1-cs-48', 'cse-2015-1-cs-48'],
  gen(r) {
    const V = r.pick([
      { src: 'int f(int a[], int n) {\n    int i, c = 0, x = 0;\n    for (i = 0; i < n; i++) {\n        if (c == 0) { x = a[i]; c = 1; }\n        else if (a[i] == x) c++;\n        else c--;\n    }\n    return x;\n}', q: 'Suppose some value occurs more than n/2 times in the array a of n elements. Which one of the following does f return?', c: ['The value that occurs more than n/2 times', 'Each c-- cancels one copy of x against a different value. A majority value cannot be cancelled completely.'], w: [['The value that occurs the least number of times', 'A rare value is cancelled by the majority.'], ['The last element of the array', 'x changes only when c is 0, so it need not be the last element.'], ['The median position of the array, n/2', 'The function returns a value from the array, not an index.']], why: 'Pair each element that differs from x with one copy of x. More than half the elements are equal, so some copy of the majority value stays unpaired and is in x at the end.', name: 'Majority vote (Boyer–Moore)' },
      { src: 'int f(int a[], int n) {\n    int i, x = a[0], y = a[0];\n    for (i = 1; i < n; i++) {\n        x = (x + a[i] > a[i]) ? x + a[i] : a[i];\n        y = (x > y) ? x : y;\n    }\n    return y;\n}', q: 'Which one of the following does f return for an array a of n ≥ 1 integers?', c: ['The largest sum of a non-empty contiguous subarray', 'x is the best sum ending at i and y the best seen so far.'], w: [['The sum of all the positive elements', 'Positive elements that are separated by a large negative one are not joined.'], ['The largest element of the array', 'x also extends earlier sums whenever that helps.'], ['The largest sum of a prefix of the array', 'x restarts at a[i] when the running sum is not positive, so the subarray may start anywhere.']], why: 'After pass i, x is the largest sum of a subarray that ends at i: either a[i] alone, or a[i] added to the best one ending at i − 1. y keeps the maximum of these.', name: 'Maximum subarray (Kadane)' },
      { src: 'int f(int a[], int n) {\n    int i = 0, j = n - 1, t, c = 0;\n    while (i < j) {\n        while (i < j && a[i] % 2 == 0) i++;\n        while (i < j && a[j] % 2 != 0) j--;\n        if (i < j) { t = a[i]; a[i] = a[j]; a[j] = t; c++; }\n    }\n    return c;\n}', q: 'All elements of a are non-negative. Which one of the following is true about a after f returns?', c: ['All the even elements come before all the odd elements', 'i skips evens, j skips odds, and each wrongly placed pair is exchanged.'], w: [['The array is sorted in ascending order', 'Only parity is examined, never the sizes of the elements.'], ['All the odd elements come before all the even elements', 'It is the other way round: i moves past even elements.'], ['The array is reversed', 'Pairs are exchanged only when the left one is odd and the right one is even.']], why: 'Everything to the left of i is even and everything to the right of j is odd. This stays true in every pass, and the loop ends when i and j meet.', name: 'Two-pointer partition' },
      { src: 'int f(unsigned int n) {\n    int c = 0;\n    while (n) {\n        n = n & (n >> 1);\n        c++;\n    }\n    return c;\n}', q: 'Which one of the following does f return?', c: ['The length of the longest run of consecutive 1s in the binary form of n', 'Each pass shortens every run of 1s by exactly one.'], w: [['The number of 1s in the binary form of n', 'All runs shrink at the same time, so 1s in different runs are not counted separately.'], ['The number of bits in the binary form of n', 'A number such as 1000 in binary becomes 0 after one pass.'], ['The number of runs of consecutive 1s in the binary form of n', 'The number of passes depends on the longest run, not on how many runs there are.']], why: 'A bit of n & (n >> 1) is 1 only if that bit and the one to its left are both 1. A run of length k therefore becomes a run of length k − 1.', name: 'Longest run of 1s' },
      { src: 'int f(int a[], int b[], int n) {\n    int i = 0, j = 0, c = 0;\n    while (i < n && j < n) {\n        if (a[i] == b[j]) { c++; i++; j++; }\n        else if (a[i] < b[j]) i++;\n        else j++;\n    }\n    return c;\n}', q: 'Arrays a and b are sorted in ascending order and each has n distinct elements. Which one of the following does f return?', c: ['The number of elements common to a and b', 'c increases exactly when the same value is found in both arrays.'], w: [['The number of positions i with a[i] = b[i]', 'i and j move independently, so equal values may be at different positions.'], ['The number of distinct elements in a and b together', 'Elements found in only one array are skipped, not counted.'], ['The length of the longest common contiguous subarray', 'c is never reset, so the common elements need not be next to each other.']], why: 'The smaller of a[i] and b[j] cannot appear later in the other sorted array, so it is safe to skip it. Equal values are counted once.', name: 'Merge-style intersection' },
    ])
    return {
      t: `Consider the following C function.\n\n${code(V.src)}\n\n${V.q}`,
      mcq: { c: V.c, w: V.w },
      ap: 'Look for a statement that stays true after every pass (a loop invariant); at the end of the loop it says what is computed.',
      con: ['Loop invariant', V.name],
      st: [['Find the invariant', V.why], ['Apply it when the loop ends', `So the function gives: ${V.c[0][0].toLowerCase()}${V.c[0].slice(1)}. ${V.c[1]}`], ['Rule out the other options', V.w.map((x) => `- ${x[0]}: ${x[1]}`).join('\n')]],
      sc: 'Try a tiny array of three or four elements: it usually removes two options at once.',
    }
  },
})
