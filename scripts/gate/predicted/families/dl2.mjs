/* Digital Logic, part 2: canonical forms, gate counts, fixed point. */
import { F, R, k, tbl, bin, range, fx } from '../lib.mjs'
const s = 'dl'

F({
  id: 'dl-canon', s, tp: 'boolean', m: 2, tpl: 'dl.canon', tags: ['canonical-forms', 'sop-pos', 'complement'], basis: ['cse-2024-1-cs-37', 'cse-2024-2-cs-40', 'cse-2025-1-cs-14'],
  gen(r) {
    for (;;) {
      const ones = r.sample(range(0, 7), r.int(3, 5)).sort((a, b) => a - b)
      const z = range(0, 7).filter((x) => !ones.includes(x))
      const f = (x) => ones.includes(x)
      const L = (xs) => xs.join(', ')
      const dual = range(0, 7).filter((x) => !f(7 - x))
      const same = (a, b) => L(a) === L(b)
      const swapped = range(0, 7).filter((x) => f(((x & 1) << 2) | (x & 2) | (x >> 2)))
      const S = [
        [R`$F = \prod M(${L(z)})$`, true, `The maxterms are the rows where $F = 0$: ${L(z)}.`],
        [R`$F = \prod M(${L(ones)})$`, false, 'This lists the minterm numbers as maxterms, which gives the complement of $F$.'],
        [R`$\bar{F} = \sum m(${L(z)})$`, true, 'The complement is 1 on exactly the rows where $F$ is 0.'],
        [R`$F$ is self-dual`, same(dual, ones), `$F$ is self-dual when rows $i$ and $7 - i$ always have opposite values. ${same(dual, ones) ? 'That holds for all four pairs.' : `It fails for the pair ${(() => { const i = range(0, 3).find((x) => f(x) === f(7 - x)); return `${i} and ${7 - i}` })()}.`}`],
        [R`$F(X, Y, Z) = F(Z, Y, X)$ for all inputs`, same(swapped, ones), `Exchanging $X$ and $Z$ swaps rows 1 and 4, and rows 3 and 6. ${same(swapped, ones) ? 'F has equal values in both pairs.' : `$F$ differs on ${f(1) !== f(4) ? 'rows 1 and 4' : 'rows 3 and 6'}.`}`],
        [R`The dual of $F$ is $\sum m(${L(dual)})$`, true, 'The dual is $\\overline{F(\\bar{X}, \\bar{Y}, \\bar{Z})}$: row $i$ takes the complement of row $7 - i$.'],
        [R`$F$ has ${8 - z.length} maxterms`, z.length === ones.length, `It has ${ones.length} minterms, so it has $8 - ${ones.length} = ${z.length}$ maxterms.`],
        [R`$\bar{F} = \prod M(${L(ones)})$`, true, 'The complement is 0 exactly where $F$ is 1.'],
      ]
      const opts = r.sample(S, 4)
      if (!opts.some((o) => o[1]) || opts.every((o) => o[1])) continue
      return {
        t: R`Consider the Boolean function $F(X, Y, Z) = \sum m(${L(ones)})$. Which of the following statements is/are correct?`,
        msq: opts,
        ap: 'Write the truth table once. Minterms are the rows with value 1, maxterms the rows with value 0; complement and dual are read from the same table.',
        con: ['Minterms and maxterms', 'Complement', 'Dual'],
        an: { kind: 'table', cols: range(0, 7).map((i) => bin(i, 3)), rows: [range(0, 7).map((i) => (f(i) ? 1 : 0))], rowLabels: ['F'], corner: 'XYZ' },
        st: [['Truth table', `$F = 1$ on rows ${L(ones)} and $F = 0$ on rows ${L(z)}.`], ['Check each statement', opts.map((o) => `- ${o[0]}: ${o[2]}`).join('\n')], ['Keep the correct ones', `${opts.filter((o) => o[1]).length} of the four statements hold.`]],
        pit: ['$\\sum m$ and $\\prod M$ over the same list describe complementary functions, not the same function.'],
      }
    }
  },
})
F({
  id: 'dl-gatemin', s, tp: 'gates', m: 1, tpl: 'dl.gatemin', tags: ['nand', 'nor', 'universal-gates'], basis: ['cse-2009-cs-6', 'cse-2016-2-cs-7'],
  gen(r) {
    const N = r.bool() ? 'NAND' : 'NOR'
    // Exhaustive search over circuits of 2-input gates of one kind on three variables.
    const X = [0b11110000, 0b11001100, 0b10101010]
    const g = N === 'NAND' ? (a, b) => ~(a & b) & 255 : (a, b) => ~(a | b) & 255
    const need = (target) => {
      const go = (have, left) => {
        if (have.includes(target)) return true
        if (!left) return false
        for (let i = 0; i < have.length; i++) for (let j = i; j < have.length; j++) { const v = g(have[i], have[j]); if (!have.includes(v) && go([...have, v], left - 1)) return true }
        return false
      }
      for (let n = 0; n <= 5; n++) if (go(X, n)) return n
      return 99
    }
    const [a, b, c] = X
    const n = (x) => ~x & 255
    const E = r.pick([
      ['XY + Z', (a & b) | c, { NAND: ['$\\bar{Z}$ takes 1 gate (both inputs $Z$).', '$\\overline{XY}$ takes 1 gate.', '$\\overline{\\overline{XY}\\cdot\\bar{Z}} = XY + Z$ takes 1 gate.'], NOR: ['Invert $X$ and $Y$: 2 gates.', '$\\overline{\\bar{X} + \\bar{Y}} = XY$: 1 gate.', 'NOR with $Z$ and invert: 2 gates.'] }],
      ['(X + Y)Z', (a | b) & c, { NOR: ['$\\bar{Z}$ takes 1 gate.', '$\\overline{X + Y}$ takes 1 gate.', '$\\overline{\\overline{X + Y} + \\bar{Z}} = (X + Y)Z$ takes 1 gate.'], NAND: ['Invert $X$ and $Y$: 2 gates.', '$\\overline{\\bar{X}\\,\\bar{Y}} = X + Y$: 1 gate.', 'NAND with $Z$ and invert: 2 gates.'] }],
      ['X \\oplus Y', a ^ b, { NAND: ['$G_1 = \\overline{XY}$.', '$G_2 = \\overline{X G_1}$ and $G_3 = \\overline{Y G_1}$.', '$\\overline{G_2 G_3} = X\\bar{Y} + \\bar{X}Y$.'], NOR: ['The 4-gate NOR version of the same structure gives XNOR.', 'One more NOR used as an inverter gives XOR.'] }],
      ['\\overline{X \\oplus Y}', n(a ^ b), { NOR: ['$G_1 = \\overline{X + Y}$.', '$G_2 = \\overline{X + G_1}$ and $G_3 = \\overline{Y + G_1}$.', '$\\overline{G_2 + G_3}$ is XNOR.'], NAND: ['Four NAND gates give XOR.', 'One more NAND used as an inverter gives XNOR.'] }],
      ['X\\bar{Y}', a & n(b), { NAND: ['Invert $Y$: 1 gate.', '$\\overline{X\\bar{Y}}$: 1 gate.', 'Invert the result: 1 gate.'], NOR: ['Invert $X$: 1 gate.', '$\\overline{\\bar{X} + Y} = X\\bar{Y}$: 1 gate.'] }],
      ['X + \\bar{Y}', a | n(b), { NOR: ['Invert $Y$: 1 gate.', '$\\overline{X + \\bar{Y}}$: 1 gate.', 'Invert the result: 1 gate.'], NAND: ['Invert $X$: 1 gate.', '$\\overline{\\bar{X}Y} = X + \\bar{Y}$: 1 gate.'] }],
      ['X\\bar{Y} + Z', (a & n(b)) | c, { NAND: ['Invert $Y$ and $Z$: 2 gates.', '$\\overline{X\\bar{Y}}$: 1 gate.', 'Combine with $\\bar{Z}$: 1 gate.'], NOR: ['$\\overline{\\bar{X} + Y} = X\\bar{Y}$ needs $\\bar{X}$: 2 gates.', 'NOR with $Z$ and invert: 2 gates.'] }],
      ['XY + XZ', a & (b | c), { NOR: ['$\\overline{Y + Z}$: 1 gate.', '$\\bar{X}$: 1 gate.', '$\\overline{\\overline{Y + Z} + \\bar{X}} = X(Y + Z)$: 1 gate.'], NAND: ['$\\overline{XY}$: 1 gate.', '$\\overline{XZ}$: 1 gate.', 'NAND of the two: 1 gate.'] }],
    ])
    const v = need(E[1])
    return {
      t: `The minimum number of 2-input ${N} gates needed to realise $F = ${E[0]}$ is ______. (Only uncomplemented variables are available as inputs.)`,
      nat: v,
      ap: `Rewrite $F$ with De Morgan's laws so that every operation is a ${N}; a ${N} with both inputs tied together is an inverter.`,
      con: [`${N} realisation`, "De Morgan's laws"],
      st: [['Build the circuit', E[2][N].map((x) => `- ${x}`).join('\n')], ['Count the gates', `The circuit above uses **${v}** gates.`], ['Why fewer cannot work', `An exhaustive search over all circuits with ${v - 1} or fewer 2-input ${N} gates never produces $F$.`]],
      pit: ['An inverter also costs a gate.'],
    }
  },
})
F({
  id: 'dl-fixed', s, tp: 'number', m: 1, tpl: 'dl.fixed', tags: ['fixed-point', 'range', 'precision'], basis: ['cse-2017-2-cs-1', 'cse-2018-cs-33'],
  gen(r) {
    const i = r.int(3, 7)
    const f = r.int(2, 5)
    const n = i + f + 1
    const kind = r.pick(['min', 'max', 'val'])
    if (kind === 'val') {
      const raw = -r.int(2 ** f + 1, 2 ** (i + f) - 1)
      return {
        t: `A ${n}-bit fixed-point number in 2's complement form has 1 sign bit, ${i} integer bits and ${f} fraction bits. The value represented by ${k(bin(raw, n))} is ______.`,
        nat: { v: raw / 2 ** f, dp: 3 },
        ap: `Read the bits as a ${n}-bit signed integer, then divide by $2^{${f}}$ to place the binary point.`,
        con: ['Fixed-point representation', "2's complement"],
        st: [['Read as an integer', `$-2^{${n - 1}} + ${raw + 2 ** (n - 1)} = ${raw}$`], ['Place the binary point', `$$\\frac{${raw}}{2^{${f}}} = ${raw / 2 ** f}$$`]],
        chk: () => [...bin(raw, n)].reduce((a, b, j) => a + (j ? 1 : -1) * Number(b) * 2 ** (i - j), 0),
      }
    }
    const v = kind === 'max' ? 2 ** i - 2 ** -f : -(2 ** i)
    return {
      t: `A ${n}-bit fixed-point format in 2's complement form has 1 sign bit, ${i} integer bits and ${f} fraction bits. The ${kind === 'max' ? 'largest' : 'smallest (most negative)'} number it can represent is ______.`,
      nat: { v, dp: 3 },
      ap: `The bits form a signed integer scaled by $2^{-${f}}$, so scale the ends of the integer range.`,
      con: ['Fixed-point representation', 'Range'],
      st: [['Integer range', `${n} bits hold $-2^{${n - 1}}$ to $2^{${n - 1}} - 1$.`], ['Scale', kind === 'max' ? `$$\\frac{2^{${n - 1}} - 1}{2^{${f}}} = 2^{${i}} - 2^{-${f}} = ${v}$$` : `$$\\frac{-2^{${n - 1}}}{2^{${f}}} = -2^{${i}} = ${v}$$`]],
      pit: ["The negative end is $-2^{i}$ exactly; only the positive end loses one step of $2^{-f}$."],
    }
  },
})
F({
  id: 'dl-signmag', s, tp: 'arithmetic', m: 1, tpl: 'dl.overflow', tags: ['twos-complement', 'overflow', 'conditions'], basis: ['cse-2022-cs-8', 'cse-2024-1-cs-3'],
  gen(r) {
    const n = r.pick([4, 5, 6])
    const lo = -(2 ** (n - 1))
    const hi = -lo - 1
    const x = r.bool() ? r.int(2, hi) : -r.int(2, -lo)
    const sub = r.bool()
    const ok = range(lo, hi).filter((y) => { const z = sub ? x - y : x + y; return z < lo || z > hi })
    const limit = sub ? (x > 0 ? `Y < ${x - hi}` : `Y > ${x - lo}`) : x > 0 ? `Y > ${hi - x}` : `Y < ${lo - x}`
    return {
      t: `Registers X and Y hold ${n}-bit integers in 2's complement form, and X contains ${k(bin(x, n))}. The number of different values of Y for which X ${sub ? '−' : '+'} Y causes an arithmetic overflow is ______.`,
      nat: ok.length,
      ap: `Turn overflow into an inequality on $Y$ using the range $[${lo}, ${hi}]$, then count the integers that satisfy it.`,
      con: ["2's complement range", 'Overflow condition'],
      an: { kind: 'numberline', min: lo, max: hi, intervals: [{ from: Math.min(...ok), to: Math.max(...ok), label: 'overflow', tone: 'error' }] },
      st: [['Value of X', `${k(bin(x, n))} is $${x}$.`], ['Condition for overflow', `$${x} ${sub ? '-' : '+'} Y$ leaves $[${lo}, ${hi}]$ when $${limit}$. (On the other side $Y$ itself would have to be out of range.)`], ['Count', `$Y$ runs from ${Math.min(...ok)} to ${Math.max(...ok)}: **${ok.length}** values.`]],
      chk: () => range(0, 2 ** n - 1).filter((y) => { const Y = y > hi ? y - 2 ** n : y; const z = sub ? x - Y : x + Y; return z !== ((((z - lo) % 2 ** n) + 2 ** n) % 2 ** n) + lo }).length,
    }
  },
})
