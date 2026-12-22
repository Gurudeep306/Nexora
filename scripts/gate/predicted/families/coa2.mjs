/* Computer Organization and Architecture, part 2: harder and missing forms. */
import { F, R, tbl, bin, range, sum, fx, lg, mb, gcd, code, rawFig, T } from '../lib.mjs'
const s = 'coa'
const nt = (v, d = 2) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : { v, dp: d })
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
const clog = (n) => Math.ceil(Math.log2(n) - 1e-12)

/* ── Addressing modes from a memory table ── */
F({
  id: 'coa2-ea', s, tp: 'isa', m: 2, w: 1.2, tpl: 'coa.addrmode', tags: ['addressing-modes', 'indexed-addressing', 'relative-addressing'], basis: ['cse-2017-1-cs-49', 'cse-2011-cs-21', 'cse-2015-1-cs-8', 'cse-2025-2-cs-18'],
  gen(r) {
    const P = r.int(10, 40) * 10
    const Dv = r.int(5, 9) * 100 + r.int(0, 9) * 10
    const x = r.int(2, 18) * 5
    const reg = r.int(10, 14) * 100 + r.int(0, 9) * 10
    const ind = r.int(15, 19) * 100 + r.int(0, 9) * 10
    const next = P + 2
    const M = new Map()
    const vals = r.sample(range(21, 98).map((v) => v * 10 + r.int(1, 9)), 6)
    M.set(Dv, ind)
    M.set(ind, vals[0])
    M.set(next + Dv, vals[1])
    M.set(Dv + x, vals[2])
    M.set(reg, vals[3])
    M.set(reg - 1, vals[4])
    M.set(P + Dv, vals[5])
    if (M.size !== 7 || [...M.keys()].some((a) => a === P || a === P + 1)) return this.gen(r)
    const modes = {
      immediate: [null, Dv, `The operand is the address field itself: ${Dv}.`],
      direct: [Dv, ind, `EA = ${Dv}, and M[${Dv}] = ${ind}.`],
      'memory indirect': [ind, vals[0], `EA = M[${Dv}] = ${ind}, and M[${ind}] = ${vals[0]}.`],
      'PC-relative': [next + Dv, vals[1], `EA = PC + ${Dv} = ${next} + ${Dv} = ${next + Dv}, and M[${next + Dv}] = ${vals[1]}.`],
      indexed: [Dv + x, vals[2], `EA = ${Dv} + XR = ${Dv} + ${x} = ${Dv + x}, and M[${Dv + x}] = ${vals[2]}.`],
      'register indirect': [reg, vals[3], `EA = R1 = ${reg}, and M[${reg}] = ${vals[3]}.`],
      autodecrement: [reg - 1, vals[4], `R1 is first reduced by 1 to ${reg - 1}, so EA = ${reg - 1}, and M[${reg - 1}] = ${vals[4]}.`],
    }
    const names = Object.keys(modes)
    const mem = [...M].sort((a, b) => a[0] - b[0])
    const t = `The memory of a computer is word addressable. A two-word instruction "Load to AC" is stored at addresses ${P} and ${P + 1}. The first word holds the operation code and the mode, and the second word holds the address field, whose value is ${Dv}. When the effective address is computed, the PC already holds the address of the next instruction. The processor register R1 contains ${reg} and the index register XR contains ${x}. Autodecrement reduces R1 by 1 before it is used. Some memory contents are given below, with all numbers in decimal.\n\n${tbl(['Address', ...mem.map((m) => m[0])], [['Content', ...mem.map((m) => m[1])]])}\n\n`
    const ask = r.pick(['msq', 'msq', 'which', 'nat', 'diff'])
    const base = { ap: 'The mode only says how to get the effective address (EA). Work out the EA for each mode, then read the memory once more to get the operand.', con: ['Effective address', 'Addressing modes'], pit: [`The PC holds ${next} here, not ${P}: the instruction takes two words.`, 'Direct mode reads memory once for the operand. Indirect mode reads it twice.'] }
    // A second evaluation from the definitions, reading the table again.
    const load = (m) => { const g = (a) => mem.find((y) => y[0] === a)[1]; let pc = P; pc += 2; let R1 = reg; switch (m) { case 'immediate': return Dv; case 'direct': return g(Dv); case 'memory indirect': return g(g(Dv)); case 'PC-relative': return g(pc + Dv); case 'indexed': return g(x + Dv); case 'register indirect': return g(R1); default: R1--; return g(R1) } }
    if (ask === 'msq') {
      const four = r.sample(names, 4)
      const wrong = { immediate: ind, direct: vals[0], 'memory indirect': ind, 'PC-relative': vals[5], indexed: ind, 'register indirect': reg, autodecrement: vals[3] }
      const ok = four.map(() => r.bool(0.55))
      if (!ok.some(Boolean)) ok[0] = true
      const list = four.map((m, i) => [`In ${m} mode, the value loaded into AC is ${ok[i] ? modes[m][1] : wrong[m]}`, ok[i], modes[m][2]])
      return { ...base, t: `${t}Which of the following statements is/are correct?`, msq: list, st: [['Common facts', `Address field ${Dv}, PC = ${P} + 2 = ${next}, R1 = ${reg}, XR = ${x}.`], ['Effective address and operand for each mode', tbl(['Mode', 'EA', 'Operand'], four.map((m) => [m, modes[m][0] ?? 'not needed', modes[m][1]]))], ['Compare with the statements', list.map((y) => `- ${y[0]}: **${y[1] ? 'correct' : 'wrong'}**. ${y[2]}`).join('\n')]], chk: () => four.every((m, i) => (load(m) === (ok[i] ? modes[m][1] : wrong[m])) === ok[i]) }
    }
    if (ask === 'which') {
      const [c, ...o] = r.sample(names, 4)
      const v = modes[c][1]
      const cap = (y) => y[0].toUpperCase() + y.slice(1)
      return { ...base, t: `${t}After the instruction is executed, AC contains ${v}. Which one of the following addressing modes does the instruction use?`, mcq: { c: [cap(c), modes[c][2]], w: o.map((m) => [cap(m), `${modes[m][2]} This is not ${v}.`]) }, st: [['Common facts', `Address field ${Dv}, PC = ${next}, R1 = ${reg}, XR = ${x}.`], ['Find the value in the options', tbl(['Mode', 'EA', 'Operand'], [c, ...o].map((m) => [m, modes[m][0] ?? 'not needed', modes[m][1]]))], ['Match', `Only ${c} mode loads ${v}. ${modes[c][2]}`]], chk: () => load(c) === v && o.every((m) => load(m) !== v) }
    }
    if (ask === 'nat') {
      const m = r.pick(['memory indirect', 'PC-relative', 'indexed', 'autodecrement'])
      return { ...base, t: `${t}If the instruction uses ${m} addressing, the value loaded into AC is ______.`, nat: modes[m][1], st: [['Common facts', `Address field ${Dv}, PC = ${P} + 2 = ${next}, R1 = ${reg}, XR = ${x}.`], ['Effective address and operand', modes[m][2]]], chk: () => load(m) }
    }
    const [a, b] = r.sample(['memory indirect', 'PC-relative', 'indexed', 'register indirect', 'direct'], 2)
    const v = modes[a][1] + modes[b][1]
    return { ...base, t: `${t}The instruction is executed once in ${a} mode and once in ${b} mode, with the same initial register and memory contents. The sum of the two values loaded into AC is ______.`, nat: v, st: [[`${a[0].toUpperCase()}${a.slice(1)} mode`, modes[a][2]], [`${b[0].toUpperCase()}${b.slice(1)} mode`, modes[b][2]], ['Add', `$${modes[a][1]} + ${modes[b][1]} = ${v}$`]], chk: () => load(a) + load(b) }
  },
})

/* ── ALU design ── */
F({
  id: 'coa2-alu', s, tp: 'datapath', m: 2, w: 1.2, tpl: 'coa.datapath', tags: ['alu', 'datapath', 'control-signals'], basis: ['cse-2025-1-cs-17', 'cse-2020-cs-4', 'cse-2013-cs-28'],
  gen(r) {
    const src = { B: 'B', nB: "B'", zero: 'all 0s', ones: 'all 1s' }
    const full = { B: 'the operand $B$', nB: 'the bitwise complement of $B$', zero: 'all bits 0', ones: 'all bits 1' }
    const order = r.shuffle(Object.keys(src))
    const fn = { B0: ['$A + B$', 'B'], B1: ['$A + B + 1$', 'B + 1'], nB0: ['$A - B - 1$', "B' = -B - 1"], nB1: ['$A - B$', "B' + 1 = -B"], zero0: ['$A$', '0'], zero1: ['$A + 1$', '1'], ones0: ['$A - 1$', '-1'], ones1: ['$A$', '-1 + 1 = 0'] }
    const val = (y, a, b, c, n) => (a + { B: b, nB: 2 ** n - 1 - b, zero: 0, ones: 2 ** n - 1 }[y] + c) % 2 ** n
    const n = r.pick([4, 8, 8])
    const sel = (y) => bin(order.indexOf(y), 2)
    const table = tbl(['$S_1$', '$S_0$', 'Input $Y$ of the adder'], order.map((y, i) => [bin(i, 2)[0], bin(i, 2)[1], full[y]]))
    const fig = rawFig(480, 270, 'An adder with input A, input Y chosen by a 4 to 1 multiplexer with select lines S1 and S0, carry input C0 and output F', [
      '<path d="M60,30 L170,60 L170,170 L60,200 z"/>', T(115, 112, '4 : 1'), T(115, 132, 'MUX'),
      ...order.map((y, i) => `<line x1="42" y1="${62 + i * 36}" x2="60" y2="${62 + i * 36}"/>${T(20, 67 + i * 36, src[y] === 'all 0s' ? '0…0' : src[y] === 'all 1s' ? '1…1' : src[y], 'font-size="14"')}${T(72, 67 + i * 36, i, 'font-size="13"')}`),
      '<line x1="100" y1="235" x2="100" y2="190" marker-end="url(#ah)"/><line x1="132" y1="235" x2="132" y2="181" marker-end="url(#ah)"/>', T(98, 253, 'S1'), T(134, 253, 'S0'),
      '<line x1="170" y1="115" x2="268" y2="115" marker-end="url(#ah)"/>', T(215, 105, 'Y'),
      '<rect x="270" y="50" width="120" height="100"/>', T(330, 96, `${n}-bit`), T(330, 116, 'adder'),
      '<line x1="215" y1="72" x2="268" y2="72" marker-end="url(#ah)"/>', T(203, 77, 'A'),
      '<line x1="330" y1="195" x2="330" y2="152" marker-end="url(#ah)"/>', T(330, 213, 'C0'),
      '<line x1="390" y1="100" x2="442" y2="100" marker-end="url(#ah)"/>', T(456, 105, 'F'),
    ].join('\n'))
    const intro = `The figure shows the arithmetic part of an ${n === 8 ? '8' : ''}`.replace(/an $/, 'a 4') + `-bit ALU. The adder computes $F = A + Y + C_0$ and drops the final carry. The control inputs $S_1 S_0$ choose $Y$ as follows.\n\n${table}\n\nNumbers are in 2's complement form. `
    const ap = "Replace $Y$ by its value in 2's complement: all 1s stands for $-1$, and the complement of $B$ stands for $-B - 1$. Then add the carry input."
    const con = ["ALU design", "2's complement arithmetic"]
    const rows = order.flatMap((y) => [0, 1].map((c) => [sel(y), c, fn[y + c][0]]))
    const allT = ['Function for every control setting', tbl(['$S_1S_0$', '$C_0$', '$F$'], rows)]
    const ask = r.pick(['set', 'val', 'msq'])
    const good = () => Object.keys(src).every((y) => [0, 1].every((c) => { for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) { const want = { B0: a + b, B1: a + b + 1, nB0: a - b - 1, nB1: a - b, zero0: a, zero1: a + 1, ones0: a - 1, ones1: a }[y + c]; if (val(y, a, b, c, 4) !== ((want % 16) + 16) % 16) return false } return true }))
    if (ask === 'set') {
      const target = r.pick(['nB1', 'ones0', 'zero1', 'B1', 'nB0', 'B0'])
      const y = target.slice(0, -1)
      const c = +target.at(-1)
      const lab = (q) => `$S_1S_0 = ${sel(q.slice(0, -1))}$, $C_0 = ${q.at(-1)}$`
      const others = r.shuffle(Object.keys(fn).filter((q) => q !== target))
      const pref = [`${y}${1 - c}`, ...others.filter((q) => q !== `${y}${1 - c}`)]
      return {
        t: `${intro}Which one of the following control settings makes the ALU compute $F = ${fn[target][0].slice(1, -1)}$?`, fig, mcq: { c: [lab(target), `It gives $F = A + Y + ${c}$ with $Y$ as ${full[y]}, which is ${fn[target][0]}.`], w: pref.slice(0, 3).map((q) => [lab(q), `This setting gives $F = ${fn[q][0].slice(1, -1)}$.`]) }, ap, con,
        st: [['Value of each input', `${full.nB[0].toUpperCase()}${full.nB.slice(1)} is $-B - 1$, and ${full.ones} is $-1$.`], allT, ['Pick the setting', `$${fn[target][0].slice(1, -1)}$ needs ${lab(target)}.`]], pit: ["Subtraction needs both the complement of $B$ and the carry input 1. Without the carry the result is one too small."], chk: good,
      }
    }
    if (ask === 'val') {
      const [a, b] = [r.int(1, 2 ** n - 2), r.int(1, 2 ** n - 2)]
      const y = r.pick(['nB', 'nB', 'B', 'ones'])
      const c = r.int(0, 1)
      if (y === 'ones' && c) return this.gen(r)
      const v = val(y, a, b, c, n)
      const Y = { B: b, nB: 2 ** n - 1 - b, zero: 0, ones: 2 ** n - 1 }[y]
      return {
        t: `${intro}Let $A = ${bin(a, n)}$ and $B = ${bin(b, n)}$ in binary. For $S_1S_0 = ${sel(y)}$ and $C_0 = ${c}$, the output $F$, read as an unsigned decimal number, is ______.`, fig, nat: v, ap, con,
        st: [['Find $Y$', `$S_1S_0 = ${sel(y)}$ selects ${full[y]}, so $Y = ${bin(Y, n)}$.`], ['Add', `$${bin(a, n)} + ${bin(Y, n)} + ${c} = ${(a + Y + c).toString(2).padStart(n, '0')}$${a + Y + c >= 2 ** n ? `. The carry out of the ${n} bits is dropped, which leaves $${bin(v, n)}$` : ''}.`], ['Convert', `$${bin(v, n)}_2 = ${v}$. This agrees with $F = ${fn[y + c][0].slice(1, -1)}$ modulo $2^{${n}}$.`]], pit: ['The output is read as unsigned here. A leading 1 does not make it negative.'],
        chk: () => { const f = { B0: a + b, B1: a + b + 1, nB0: a - b - 1, nB1: a - b, ones0: a - 1 }[y + c]; return ((f % 2 ** n) + 2 ** n) % 2 ** n },
      }
    }
    const keys = r.sample(Object.keys(fn), 4)
    const ok = keys.map(() => r.bool(0.55))
    if (!ok.some(Boolean)) ok[1] = true
    const swap = { B0: 'B1', B1: 'B0', nB0: 'nB1', nB1: 'nB0', zero0: 'zero1', zero1: 'zero0', ones0: 'ones1', ones1: 'ones0' }
    const list = keys.map((q, i) => [`$S_1S_0 = ${sel(q.slice(0, -1))}$ and $C_0 = ${q.at(-1)}$ gives $F = ${fn[ok[i] ? q : swap[q]][0].slice(1, -1)}$`, ok[i], `$Y$ is ${full[q.slice(0, -1)]}, so $F = ${fn[q][0].slice(1, -1)}$.`])
    return { t: `${intro}Which of the following statements is/are correct?`, fig, msq: list, ap, con, st: [['Value of each input', `${full.nB[0].toUpperCase()}${full.nB.slice(1)} is $-B - 1$, and ${full.ones} is $-1$.`], allT, ['Compare', list.map((y) => `- ${y[0]}: **${y[1] ? 'correct' : 'wrong'}**`).join('\n')]], pit: ['All 1s with a carry input of 1 adds 0, so $F = A$ appears twice in the table.'], chk: good }
  },
})

/* ── Microprogrammed control memory ── */
F({
  id: 'coa2-ucode', s, tp: 'datapath', m: 2, w: 1.2, lv: 3, tpl: 'coa.datapath', tags: ['microprogramming', 'control-unit', 'control-word'], basis: ['cse-2008-cs-37', 'cse-2004-cs-67', 'cse-2025-1-cs-17'],
  gen(r) {
    const v = r.pick(['hv', 'hv', 'hv', 'inv', 'max'])
    const con = ['Control memory size', 'Horizontal and vertical microprogramming']
    if (v === 'hv') {
      const sg = r.pick([25, 30, 40, 50, 60, 63, 90, 100, 120])
      const I = r.pick([20, 24, 30, 32, 40, 50])
      const u = r.int(4, 7)
      const f = r.int(2, 4)
      const k = r.pick([2, 3])
      const H = f + I * u
      const V = H * k
      const [aH, aV] = [clog(H), clog(V)]
      const cond = r.pick([0, 4, 8])
      const cb = cond ? lg(cond) : 0
      const enc = clog(sg + 1)
      const [wH, wV] = [sg + cb + aH, enc + cb + aV]
      const [sH, sV] = [H * wH, V * wV]
      const ask = r.pick(['save', 'H', 'V'])
      const key = { save: sH - sV, H: sH, V: sV }[ask]
      if (key <= 0) return this.gen(r)
      return {
        t: `A processor has ${I} machine instructions and ${sg} control signals. With horizontal microprogramming (one bit for each control signal), every machine instruction needs its own ${u} microinstructions, and all instructions share a fetch routine of ${f} microinstructions. With vertical microprogramming, a microinstruction has a single encoded field that activates one control signal or none, and every horizontal microinstruction has to be replaced by exactly ${k} vertical ones. In both designs, a microinstruction also has ${cond ? `a field to select one of ${cond} branch conditions and ` : ''}a next-address field that is just wide enough for the control memory of that design. The control memory holds only the microinstructions that are needed. ${{ save: 'The number of bits of control memory saved by the vertical design is', H: 'The size of the control memory of the horizontal design, in bits, is', V: 'The size of the control memory of the vertical design, in bits, is' }[ask]} ______.`,
        nat: key, ap: 'Size = (number of microinstructions) × (bits in each). Vertical words are narrower, but there are more of them, so the address field can grow.', con,
        st: [['Number of microinstructions', `Horizontal: $${f} + ${I} \\times ${u} = ${H}$. Vertical: $${k} \\times ${H} = ${V}$.`], ['Next-address field', `Horizontal: $\\lceil \\log_2 ${H} \\rceil = ${aH}$ bits. Vertical: $\\lceil \\log_2 ${V} \\rceil = ${aV}$ bits.`], ['Control field', `Horizontal: ${sg} bits. Vertical: $\\lceil \\log_2(${sg} + 1) \\rceil = ${enc}$ bits, where the extra code means "no signal".`],
          ['Sizes', tbl(['Design', 'Width', 'Size in bits'], [['Horizontal', `$${sg}${cb ? ` + ${cb}` : ''} + ${aH} = ${wH}$`, `$${H} \\times ${wH} = ${sH}$`], ['Vertical', `$${enc}${cb ? ` + ${cb}` : ''} + ${aV} = ${wV}$`, `$${V} \\times ${wV} = ${sV}$`]])], ['Answer', ask === 'save' ? `$${sH} - ${sV} = ${key}$ bits.` : `The ${ask === 'H' ? 'horizontal' : 'vertical'} control memory needs ${key} bits.`]],
        pit: ['The next-address field is different in the two designs, because the vertical microprogram is longer.', 'The fetch routine is stored once, not once per instruction.'],
        chk: () => { const need = (n) => { let b = 0; while (2 ** b < n) b++; return b }; const size = (w, c) => w * (c + (cond ? need(cond) : 0) + need(w)); const h = size(f + I * u, sg); const q = size(k * (f + I * u), need(sg + 1)); return { save: h - q, H: h, V: q }[ask] },
      }
    }
    const a = r.int(7, 11)
    const cond = r.pick([4, 8, 16])
    if (v === 'inv') {
      const sg = r.int(18, 60)
      const w = sg + lg(cond) + a
      const words = 2 ** a
      const bits = words * w
      const enc = r.bool(0.75)
      const g = r.pick([3, 4, 5])
      const b = r.int(3, 5)
      const w2 = g * b + lg(cond) + a
      if (enc) return {
        t: `The control memory of a microprogrammed processor has ${words} words and a total size of ${words * w2} bits. Each microinstruction has a field to select one of ${cond} branch conditions, a next-address field that can address the whole control memory, and ${g} control fields of equal width. Each control field activates one signal out of its own group, or no signal. The largest number of different control signals that this design can support is ______.`, nat: g * (2 ** b - 1), ap: 'Find the word width first. What remains after the address and condition fields is shared by the control fields.', con,
        st: [['Word width', `$${words * w2} / ${words} = ${w2}$ bits`], ['Bits left for control', `$${w2} - ${a} - ${lg(cond)} = ${g * b}$ bits, so each of the ${g} fields has ${b} bits.`], ['Signals per field', `One code must mean "no signal", so a field of ${b} bits supports $2^{${b}} - 1 = ${2 ** b - 1}$ signals.`], ['Total', `$${g} \\times ${2 ** b - 1} = ${g * (2 ** b - 1)}$`]], pit: [`Using $2^{${b}} = ${2 ** b}$ signals per field leaves no code for "no signal".`], chk: () => { let n = 0; for (let i = 0; i < g; i++) for (let c = 1; c < 2 ** (((words * w2) / words - a - lg(cond)) / g); c++) n++; return n },
      }
      return {
        t: `The control memory of a horizontally microprogrammed processor has ${words} words and a total size of ${bits} bits. Each microinstruction has one bit for each control signal, a field to select one of ${cond} branch conditions, and a next-address field that can address the whole control memory. The number of control signals is ______.`, nat: sg, ap: 'Divide the size by the number of words to get the width. Subtract the fields that do not carry control signals.', con,
        st: [['Word width', `$${bits} / ${words} = ${w}$ bits`], ['Other fields', `Next address: $\\log_2 ${words} = ${a}$ bits. Condition: $\\log_2 ${cond} = ${lg(cond)}$ bits.`], ['Control signals', `$${w} - ${a} - ${lg(cond)} = ${sg}$`]], pit: ['A horizontal microinstruction does not encode the signals, so each remaining bit is one signal.'], chk: () => bits / words - Math.log2(words) - Math.log2(cond),
      }
    }
    const w = r.pick([24, 28, 32, 36, 40])
    const g = r.pick([2, 3, 4, 5].filter((x) => (w - a - lg(cond)) % x === 0))
    if (!g) return this.gen(r)
    const rest = w - a - lg(cond)
    const b = rest / g
    if (b < 2 || b > 8) return this.gen(r)
    const key = g * (2 ** b - 1) - rest
    return {
      t: `The microinstructions of a control unit are ${w} bits wide and are stored in a control memory of ${2 ** a} words. Each has a field to select one of ${cond} branch conditions and a next-address field that can address the whole control memory. The remaining bits control the datapath. Design H uses these bits horizontally, with one bit for each control signal. Design V divides them into ${g} equal fields, and each field activates one signal of its own group or none. The largest number of control signals that V can support exceeds the largest number that H can support by ______.`, nat: key, ap: 'Both designs have the same bits for control. Count how many signals they can name in each case.', con,
      st: [['Bits for control', `$${w} - \\log_2 ${2 ** a} - \\log_2 ${cond} = ${w} - ${a} - ${lg(cond)} = ${rest}$`], ['Design H', `One signal per bit: ${rest} signals.`], ['Design V', `Each field has $${rest} / ${g} = ${b}$ bits and supports $2^{${b}} - 1 = ${2 ** b - 1}$ signals: $${g} \\times ${2 ** b - 1} = ${g * (2 ** b - 1)}$.`], ['Difference', `$${g * (2 ** b - 1)} - ${rest} = ${key}$`]], pit: ['Design V supports more signals, but at most one per field can be active at a time.', 'Keep one code in each field for "no signal".'],
      chk: () => { let n = 0; for (let i = 0; i < g; i++) for (let c = 1; c < 1 << b; c++) n++; let h = 0; for (let i = a + lg(cond); i < w; i++) h++; return n - h },
    }
  },
})

/* ── Two-level AMAT with a write policy ── */
F({
  id: 'coa2-amat-write', s, tp: 'cache', m: 2, w: 1.3, lv: 3, tpl: 'coa.amat', tags: ['amat', 'write-back', 'write-through'], basis: ['cse-2025-1-cs-43', 'cse-2025-2-cs-45', 'cse-2022-cs-23', 'cse-2017-2-cs-45'],
  gen(r) {
    const [t1, t2, tm] = [r.int(1, 3), r.pick([8, 10, 12, 15, 20]), r.pick([80, 100, 120, 150, 200])]
    const [m1, m2] = [r.pick([4, 5, 8, 10, 12, 20]), r.pick([10, 20, 25, 30, 40, 50])]
    const v = r.pick(['wb', 'wb', 'inv', 'wt', 'wt'])
    const con = ['AMAT', 'Write-back and write-through']
    if (v !== 'wt') {
      const [d1, d2] = [r.pick([10, 20, 25, 30, 40, 50]), r.pick([10, 20, 25, 30, 40, 50])]
      const p2 = t2 + (d1 / 100) * t2 + (m2 / 100) * (tm + (d2 / 100) * tm)
      const key = t1 + (m1 / 100) * p2
      const setup = (hide) => `A system has an L1 cache, an L2 cache and a main memory. An access to L1 takes ${t1} ns, and ${m1}% of the L1 accesses miss. Each L1 miss costs a further ${t2} ns to access L2, and ${hide ? 'some' : `${m2}%`} of these L2 accesses miss. Each L2 miss costs a further ${tm} ns to bring the block from main memory. Both caches use write-back. On ${d1}% of the L1 misses the replaced L1 block is dirty and is written to L2, which takes another ${t2} ns and always hits in L2. On ${d2}% of the L2 misses the replaced L2 block is dirty and is written to main memory, which takes another ${tm} ns. All these times add up, because there are no write buffers.`
      if (v === 'inv') return {
        t: `${setup(true)} The average memory access time seen by the processor is ${fx(key, 5)} ns. The local miss rate of L2 for the accesses caused by L1 misses, in percent, is ______.`, nat: m2, ap: 'Write the average time as a nested expression in which only the L2 miss rate is unknown, and undo it from the outside.', con,
        st: [['Cost of an L2 miss, with write-backs', `$${tm} + ${d2 / 100} \\times ${tm} = ${fx(tm * (1 + d2 / 100), 4)}$ ns`], ['Cost of an L1 miss', `$\\frac{${fx(key, 5)} - ${t1}}{${m1 / 100}} = ${fx(p2, 4)}$ ns`], ['Remove the L2 part', `$${fx(p2, 4)} - (${t2} + ${d1 / 100} \\times ${t2}) = ${fx(p2 - t2 * (1 + d1 / 100), 4)}$ ns`], ['Solve', `$m_2 = \\frac{${fx(p2 - t2 * (1 + d1 / 100), 4)}}{${fx(tm * (1 + d2 / 100), 4)}} = ${m2 / 100}$, which is ${m2}%.`]], pit: ['The write-backs are part of the miss cost. Leaving them out gives a miss rate that is too high.'],
        chk: () => { for (let x = 0; x <= 100; x++) if (Math.abs(t1 + (m1 / 100) * (t2 * (1 + d1 / 100) + (x / 100) * tm * (1 + d2 / 100)) - Number(fx(key, 5))) < 1e-4) return x; return NaN },
      }
      return {
        t: `${setup(false)} The average memory access time, in ns, is ______.`, nat: { v: key, dp: 2, unit: 'ns' }, ap: 'Work from the memory upwards. A miss costs one block transfer, plus a second transfer on the share of misses that replace a dirty block.', con,
        st: [['Cost of an L2 miss', `$${tm} + ${d2 / 100} \\times ${tm} = ${fx(tm * (1 + d2 / 100), 4)}$ ns`], ['Cost of an L1 miss', `$${t2} + ${d1 / 100} \\times ${t2} + ${m2 / 100} \\times ${fx(tm * (1 + d2 / 100), 4)} = ${fx(p2, 4)}$ ns`], ['Average access time', `$$${t1} + ${m1 / 100} \\times ${fx(p2, 4)} = ${fx(key, 4)} \\text{ ns}$$`]], pit: ['The dirty share applies to misses, not to all accesses.', 'The write of a dirty L1 block goes to L2, not to main memory.'],
        ver: `Out of 10000 accesses, ${m1 * 100} miss in L1 and ${m1 * m2} of them also miss in L2.`,
        chk: () => { const N = 1e6; const a = (N * m1) / 100; const b = (a * m2) / 100; return (N * t1 + a * t2 + ((a * d1) / 100) * t2 + b * tm + ((b * d2) / 100) * tm) / N },
      }
    }
    const rd = r.pick([60, 70, 75, 80])
    const rt = t1 + (m1 / 100) * (t2 + (m2 / 100) * tm)
    const key = (rd / 100) * rt + (1 - rd / 100) * t2
    const both = r.bool(0.3)
    const wb = r.int(1, 4)
    const key2 = (rd / 100) * rt + (1 - rd / 100) * wb
    return {
      t: `A processor has an L1 cache with an access time of ${t1} ns, an L2 cache with an access time of ${t2} ns and a main memory with an access time of ${tm} ns. Of all the memory accesses, ${rd}% are reads and the rest are writes. For reads, the miss rate of L1 is ${m1}% and the local miss rate of L2 is ${m2}%. L2 is accessed only after an L1 miss, and main memory only after an L2 miss. L1 uses write-through without write-allocate: every write is sent to L2, always hits there and takes ${t2} ns in total, because L1 is updated at the same time. ${both ? `A write buffer is now added between L1 and L2. It is never full, and with it every write takes only ${wb} ns. The average memory access time drops by ______ ns.` : 'The average memory access time, in ns, is ______.'}`,
      nat: { v: both ? key - key2 : key, dp: 2, unit: 'ns' }, ap: 'Reads and writes take different paths. Find the average time of each kind, and weigh them by their shares.', con,
      st: both ? [['What changes', 'Reads are not affected by the write buffer. Only the time of a write changes.'], ['Saving per write', `$${t2} - ${wb} = ${t2 - wb}$ ns`], ['Average over all accesses', `Writes are ${100 - rd}% of the accesses: $${fx(1 - rd / 100)} \\times ${t2 - wb} = ${fx(key - key2, 4)}$ ns.`]] : [['Average read time', `$${t1} + ${m1 / 100} \\times (${t2} + ${m2 / 100} \\times ${tm}) = ${fx(rt, 4)}$ ns`], ['Write time', `Every write takes ${t2} ns, whether or not the block is in L1.`], ['Weighted average', `$$${rd / 100} \\times ${fx(rt, 4)} + ${fx(1 - rd / 100)} \\times ${t2} = ${fx(key, 4)} \\text{ ns}$$`]],
      pit: [both ? 'The long description of the read path is not needed. Look for what really changes.' : 'With write-through, a write hit in L1 still pays for the write to L2.'],
      chk: () => { const N = 1e6; const R_ = (N * rd) / 100; const a = (R_ * m1) / 100; const rt_ = R_ * t1 + a * t2 + ((a * m2) / 100) * tm; const f = (w) => (rt_ + (N - R_) * w) / N; return both ? f(t2) - f(wb) : f(t2) },
    }
  },
})

/* ── Misses of a loop over arrays ── */
const simCache = (refs, sets, ways) => {
  const S = Array.from({ length: sets }, () => [])
  return refs.map((b) => { const q = S[b % sets]; const i = q.indexOf(b); if (i >= 0) { q.splice(i, 1); q.push(b); return true } q.push(b); if (q.length > ways) q.shift(); return false })
}
F({
  id: 'coa2-loop-miss', s, tp: 'cache', m: 2, w: 1.4, lv: 3, tpl: 'coa.cachesim', tags: ['cache', 'conflict-misses', 'set-associative'], basis: ['cse-2017-1-cs-51', 'cse-2022-cs-44', 'cse-2026-2-cs-42', 'cse-2014-1-cs-44'],
  gen(r) {
    const el = r.pick([4, 8])
    const blk = r.pick([16, 32, 64])
    const per = blk / el
    const cap = 2 ** r.int(9, 12)
    const lines = cap / blk
    const ways = r.pick([1, 1, 2, 2, 4])
    const sets = lines / ways
    const K = r.pick([2, 2, 3])
    const n = r.pick([32, 64, 128, 256])
    const nb = (n * el) / blk
    if (sets < 4 || nb < 2 || nb > sets) return this.gen(r)
    const way = sets * blk
    // Start blocks: each array begins a whole number of ways after the first, plus a shift.
    const shift = range(0, K - 1).map((i) => (i === 0 || r.bool(0.6) ? 0 : sets / 2))
    const base = range(0, K - 1).map((i) => i * Math.max(way, 1) + shift[i] * blk)
    if (base.some((b, i) => i && b < base[i - 1] + n * el)) return this.gen(r)
    // Different shifts must not overlap during the loop, or the analysis is no longer per group.
    if (new Set(shift).size > 1 && nb > sets / 2) return this.gen(r)
    const passes = r.pick([1, 1, 2])
    const nm = ['A', 'B', 'C'].slice(0, K)
    const body = K === 2 ? r.pick([['s += A[i] * B[i];', [0, 1]], ['B[i] = A[i] + 1;', [0, 1]], ['if (A[i] > B[i]) c++;', [0, 1]]]) : r.pick([['C[i] = A[i] + B[i];', [0, 1, 2]], ['s += A[i] * B[i] + C[i];', [0, 1, 2]]])
    const refs = []
    for (let p = 0; p < passes; p++) for (let i = 0; i < n; i++) for (const a of body[1]) refs.push([a, i, p, Math.floor((base[a] + i * el) / blk)])
    const hit = simCache(refs.map((x) => x[3]), sets, ways)
    const cnt = (a, p) => refs.filter((x, i) => x[0] === a && x[2] === p && !hit[i]).length
    const grp = (a) => shift.filter((x) => x === shift[a]).length
    const thrash = (a) => grp(a) > ways
    const exp = (a, p) => (thrash(a) ? n : p === 0 ? nb : 0)
    const total = hit.filter((x) => !x).length
    if (total !== sum(range(0, passes - 1).flatMap((p) => body[1].map((a) => exp(a, p))))) return this.gen(r)
    const ask = r.pick(['miss', 'miss', 'hit', 'ways'])
    const other = ways === 1 ? 2 : 1
    const tot2 = simCache(refs.map((x) => x[3]), lines / other, other).filter((x) => !x).length
    if (ask === 'ways' && (tot2 === total || K === 3 || passes === 2 || sets * ways / other < nb)) return this.gen(r)
    const key = ask === 'miss' ? total : ask === 'hit' ? (100 * (refs.length - total)) / refs.length : Math.abs(tot2 - total)
    if (ask === 'hit' && total === refs.length) return this.gen(r)
    const kind = (w) => (w === 1 ? 'direct-mapped' : `${w}-way set associative`)
    const ty = el === 4 ? 'int' : 'double'
    const src = `${ty} ${nm.map((x) => `${x}[${n}]`).join(', ')};\n${passes === 2 ? 'for (k = 0; k < 2; k++)\n  ' : ''}for (i = 0; i < ${n}; i++)\n${passes === 2 ? '  ' : ''}  ${body[0]}`
    const setOf = (a) => shift[a] % sets
    const first = refs.slice(0, Math.min(refs.length, K * 3)).map((x, i) => [`${nm[x[0]]}[${x[1]}]`, x[3], x[3] % sets, hit[i] ? 'hit' : 'miss'])
    const groups = [...new Set(shift)].map((sh) => body[1].filter((a) => shift[a] === sh))
    const why = groups.map((g) => { const L = g.map((a) => nm[a]).join(', '); return g.length > ways ? `- ${L}: ${g.length} blocks are in use at the same time in one set, which has only ${pl(ways, 'line')}. ${ways > 1 ? 'Under LRU each' : 'Each'} access removes the block that is needed next, so **every access misses**: $${g.length} \\times ${n} = ${g.length * n}$ misses in a pass.` : `- ${L}: ${pl(g.length, 'block')} in use in the set, and the set has ${pl(ways, 'line')}. ${g.length > 1 ? 'They stay there together' : 'Nothing removes it while it is in use'}, so only the first access to each block misses: $${g.length} \\times ${nb} = ${g.length * nb}$ misses in the first pass.` }).join('\n')
    return {
      t: `${cap === 512 ? 'A 512-byte' : `A ${mb(cap)}`} ${kind(ways)} data cache has a block size of ${blk} bytes${ways > 1 ? ' and uses LRU replacement' : ''}. It is initially empty, and a block is also brought into the cache on a write miss. The following C code is run. An element takes ${el} bytes. The arrays ${nm.join(', ').replace(/, (?=[^,]*$)/, ' and ')} start at the byte addresses ${base.join(', ').replace(/, (?=[^,]*$)/, ' and ')} (in decimal), respectively. All other variables are kept in registers, and the array elements in the loop body are accessed in the order ${body[1].map((a) => `${nm[a]}[i]`).join(', ')}.\n\n${code(src)}\n\n${ask === 'miss' ? 'The number of data cache misses is ______.' : ask === 'hit' ? 'The hit ratio of the data cache, in percent, is ______.' : `If the cache is replaced by a ${kind(other)} cache${other > 1 ? ' with LRU replacement' : ''} of the same capacity and block size, the number of data cache misses ${tot2 < total ? 'decreases' : 'increases'} by ______.`}`,
      nat: nt(key, 2), ap: 'Find the set of the first element of each array. Arrays that are in the same set at the same time fight for its lines. Compare their number with the associativity.', con: ['Conflict misses', 'Set index', 'Spatial locality'],
      st: [['Geometry', `Lines: $${cap} / ${blk} = ${lines}$. Sets: $${lines} / ${ways} = ${sets}$. A block holds $${blk} / ${el} = ${per}$ elements, so each array has $${n} / ${per} = ${nb}$ blocks.`],
        ['Where the arrays start', `${tbl(['Array', 'Start address', 'Block number', 'Set'], body[1].map((a) => [nm[a], base[a], base[a] / blk, setOf(a)]))}\n\nAll arrays move forward together, so arrays that start in the same set stay in the same set.`],
        ['The first accesses', tbl(['Access', 'Block', 'Set', 'Result'], first)],
        ['Count the misses', `${why}${passes === 2 ? `\n\nIn the second pass, blocks that were never removed give hits only. ${body[1].some(thrash) ? 'The arrays that fight for a set miss on every access again.' : 'All the blocks are still in the cache, so there are no new misses.'}` : ''}`],
        [ask === 'ways' ? 'Compare the two caches' : 'Answer', ask === 'miss' ? `Total: ${range(0, passes - 1).map((p) => sum(body[1].map((a) => cnt(a, p)))).join(' + ')}${passes > 1 ? ` = ${total}` : ''} misses.` : ask === 'hit' ? `There are $${passes > 1 ? '2 \\times ' : ''}${K} \\times ${n} = ${refs.length}$ accesses and ${total} misses. The hit ratio is $\\frac{${refs.length - total}}{${refs.length}} = ${fx(key, 3)}\\%$.` : `This cache has ${total} misses. The ${kind(other)} cache has ${lines / other} sets. ${tot2 < total ? `A and B still start in the same set, but now both blocks fit, so there are only $2 \\times ${nb} = ${tot2}$ misses.` : `A and B again start in the same set, but now they remove each other, so all $2 \\times ${n} = ${tot2}$ accesses miss.`} The difference is ${key}.`]],
      pit: ['The total capacity does not decide this. What matters is how many blocks that are in use together fall into the same set.', 'Use the block number, not the byte address, to find the set.'],
      chk: () => { // A second simulator with time stamps instead of ordered lists.
        const run = (st, w) => { const tag = new Map(); let [m, t] = [0, 0]; for (let p = 0; p < passes; p++) for (let i = 0; i < n; i++) for (const a of body[1]) { t++; const b = Math.floor((base[a] + i * el) / blk); if (tag.has(b)) { tag.set(b, t); continue } m++; const same = [...tag].filter(([x]) => x % st === b % st); if (same.length >= w) tag.delete(same.sort((x, y) => x[1] - y[1])[0][0]); tag.set(b, t) } return m }
        const x = run(sets, ways); return ask === 'miss' ? x : ask === 'hit' ? (100 * (refs.length - x)) / refs.length : Math.abs(run(lines / other, other) - x) },
    }
  },
})

/* ── Virtually indexed, physically tagged ── */
F({
  id: 'coa2-vipt', s, tp: 'cache', m: 2, w: 0.9, tpl: 'coa.vipt', tags: ['cache', 'virtual-memory', 'aliasing'], basis: ['cse-2013-cs-52', 'cse-2013-cs-53'],
  gen(r) {
    const pg = r.int(12, 14)
    const blk = r.int(4, 7)
    const v = r.pick(['max', 'ways', 'colour', 'colour', 'table', 'tag'])
    const con = ['Virtually indexed physically tagged cache', 'Page offset']
    const intro = 'A processor uses a virtually indexed, physically tagged L1 cache. '
    if (v === 'max') {
      const w = r.pick([2, 4, 8])
      return {
        t: `${intro}The page size is ${mb(2 ** pg)}, the block size is ${2 ** blk} bytes and the cache is ${w}-way set associative. The set index must be the same for the virtual and the physical address, whatever the address translation is. The largest possible capacity of the cache, in KB, is ______.`, nat: (w * 2 ** pg) / 1024, ap: 'The page offset is not changed by the translation. The set index and the block offset must fit inside it.', con,
        st: [['Untranslated bits', `The page offset has $\\log_2 ${2 ** pg} = ${pg}$ bits.`], ['Bits for the index', `The block offset takes ${blk} bits, so the index can have at most $${pg} - ${blk} = ${pg - blk}$ bits, that is $2^{${pg - blk}} = ${2 ** (pg - blk)}$ sets.`], ['Capacity', `$${2 ** (pg - blk)} \\times ${w} \\times ${2 ** blk} = ${w * 2 ** pg}$ bytes = ${mb(w * 2 ** pg)}`]], sc: `Each way can be at most as large as a page: $${w} \\times ${mb(2 ** pg).replace(/ (\w+)$/, R`\text{ $1}`)}$.`, pit: ['The block size cancels. Only the page size and the associativity limit the capacity.'],
        chk: () => { let c = 0; for (let k = 0; k < 24; k++) { const sets = 2 ** k; if (sets * 2 ** blk <= 2 ** pg) c = sets * w * 2 ** blk } return c / 1024 },
      }
    }
    if (v === 'ways') {
      const c = pg + r.int(1, 4)
      return {
        t: `${intro}The page size is ${mb(2 ** pg)}, the block size is ${2 ** blk} bytes and the capacity of the cache is ${mb(2 ** c)}. The designers want all the bits of the set index to come from the page offset. The smallest associativity that makes this possible is ______.`, nat: 2 ** (c - pg), ap: 'Each way of the cache is indexed by the set index and the block offset together. These bits must lie inside the page offset, so one way can be at most one page.', con,
        st: [['Largest size of one way', `The page offset has ${pg} bits, so one way can hold at most $2^{${pg}}$ bytes = ${mb(2 ** pg)}.`], ['Number of ways', `$\\frac{2^{${c}}}{2^{${pg}}} = 2^{${c - pg}} = ${2 ** (c - pg)}$`], ['Check the fields', `With ${2 ** (c - pg)} ways there are $2^{${c}} / (${2 ** (c - pg)} \\times ${2 ** blk}) = ${2 ** (pg - blk)}$ sets. Index ${pg - blk} bits + block offset ${blk} bits = ${pg} bits.`]], pit: ['A higher associativity also works, but the question asks for the smallest.'],
        chk: () => { for (let w = 1; w < 4096; w *= 2) if (Math.log2(2 ** c / w / 2 ** blk) + blk <= pg) return w; return NaN },
      }
    }
    if (v === 'colour') {
      const w = r.pick([1, 2, 4, 8])
      const c = pg + lg(w) + r.int(1, 4)
      const col = 2 ** (c - lg(w) - pg)
      const how = r.bool()
      return {
        t: `${intro}The cache has a capacity of ${mb(2 ** c)}, a block size of ${2 ** blk} bytes and is ${w === 1 ? 'direct-mapped' : `${w}-way set associative`}. The page size is ${mb(2 ** pg)}. ${how ? 'Two virtual pages that map to the same physical page must never use different sets for the same data. The operating system guarantees this by giving each page a colour. The smallest number of page colours that is needed is ______.' : 'The same physical block may be reached through several virtual addresses. The number of different sets in which this block could be placed, over all possible virtual pages, is ______.'}`, nat: col, ap: 'Compare the set index and block offset with the page offset. Index bits above the page offset are translated, so they can differ between two virtual addresses of the same data.', con: [...con, 'Page colouring'],
        st: [['Size of one way', `$\\frac{2^{${c}}}{${w}} = 2^{${c - lg(w)}}$ bytes, so index and block offset together use ${c - lg(w)} bits.`], ['Index bits outside the page offset', `$${c - lg(w)} - ${pg} = ${c - lg(w) - pg}$ bit${col > 2 ? 's' : ''}`], ['Count', `These bits can take $2^{${c - lg(w) - pg}} = ${col}$ values. ${how ? 'Pages that share a physical page must agree in them, so this many colours are needed.' : 'Each value leads to a different set.'}`]], pit: ['Divide the capacity by the associativity first. The number of ways does not take part in the index.'],
        chk: () => { const sets = 2 ** c / w / 2 ** blk; const S = new Set(); for (let p = 0; p < 256; p++) S.add(Math.floor((p * 2 ** pg) / 2 ** blk) % sets); return S.size },
      }
    }
    if (v === 'tag') {
      const pa = r.pick([32, 34, 36, 38, 40])
      const w = r.pick([2, 4, 8])
      const extra = r.int(1, 3)
      const c = pg + lg(w) + extra
      const idx = c - lg(w) - blk
      return {
        t: `${intro}Physical addresses have ${pa} bits, the page size is ${mb(2 ** pg)}, the block size is ${2 ** blk} bytes, and the cache is ${w}-way set associative with a capacity of ${mb(2 ** c)}. Since some index bits come from the virtual page number, the tag stores the complete physical frame number. The total size of all the tags in the cache, in KB (1 KB = 1024 bytes), is ______.`, nat: nt(((2 ** c / 2 ** blk) * (pa - pg)) / 8192, 2), ap: 'Here the tag is the frame number, not the usual "address minus index minus offset". Multiply its length by the number of blocks.', con,
        st: [['Tag length', `The frame number has $${pa} - ${pg} = ${pa - pg}$ bits.`], ['Number of blocks', `$2^{${c}} / 2^{${blk}} = 2^{${c - blk}} = ${2 ** (c - blk)}$`], ['Total size', `$${2 ** (c - blk)} \\times ${pa - pg} = ${2 ** (c - blk) * (pa - pg)}$ bits $= ${fx((2 ** (c - blk) * (pa - pg)) / 8192, 4)}$ KB`]], pit: [`The usual formula gives ${pa - idx - blk} bits. It is too short, because ${extra} of the index bits ${extra > 1 ? 'are' : 'is'} not part of the physical address.`],
        chk: () => { let b = 0; const blocks = 2 ** idx * w; for (let i = 0; i < blocks; i++) b += pa - pg; return b / 8 / 1024 },
      }
    }
    const lv = r.pick([2, 3])
    const e = r.pick([2, 3])
    const va = lv * (pg - e) + pg
    const w = r.pick([1, 2, 4, 8, 16])
    const c = pg + lg(w) + r.int(1, 4)
    const col = 2 ** (c - lg(w) - pg)
    return {
      t: `A computer has ${va}-bit virtual addresses and a ${lv === 2 ? 'two' : 'three'}-level page table. The table at each level occupies exactly one page, and each entry of a page table takes ${2 ** e} bytes. The processor has a ${mb(2 ** c)} ${w === 1 ? 'direct-mapped' : `${w}-way set associative`} cache that is virtually indexed and physically tagged. The smallest number of page colours needed so that no two synonyms (different virtual addresses of the same physical address) use different sets is ______.`, nat: col, ap: 'The page size is not given. Find it from the page tables first, and then compare one way of the cache with a page.', con: ['Multilevel page table', 'Page colouring', 'Cache index'],
      st: [['Page size', `Let the page have $2^p$ bytes. A table has $2^{p - ${e}}$ entries, so it uses $p - ${e}$ bits of the virtual address. $${lv}(p - ${e}) + p = ${va}$ gives $p = ${pg}$, a page of ${mb(2 ** pg)}.`], ['Size of one way', `$\\frac{2^{${c}}}{${w}} = 2^{${c - lg(w)}}$ bytes`], ['Colours', `$2^{${c - lg(w)}} / 2^{${pg}} = ${col}$`]], pit: [`A level of the table does not use $p$ bits. It uses $p - ${e}$ bits, because an entry takes ${2 ** e} bytes.`],
      chk: () => { let p = 1; while (lv * (p - e) + p < va) p++; const sets = 2 ** (c - 5) / w; const S = new Set(); for (let q = 0; q < 512; q++) S.add(((q * 2 ** p) / 32) % sets); return S.size },
    }
  },
})

/* ── Pipeline cycles, simulated ── */
/** Start cycles of every stage; lat = cycles in EX. Branches stop fetching until their EX is complete. */
const schedule = (ops, fwd) => {
  const out = []
  const ready = {}
  ops.forEach((o, i) => {
    const p = out[i - 1]
    const IF = !p ? 1 : ops[i - 1].op === 'BNE' ? p.exEnd + 1 : p.id
    const id = Math.max(IF + 1, p ? p.ex : 0)
    const ex = Math.max(id + 1, p ? p.exEnd + 1 : 0, ...o.src.map((x) => ready[x] ?? 0))
    const exEnd = ex + o.lat - 1
    out.push({ IF, id, ex, exEnd, mem: exEnd + 1, wb: exEnd + 2 })
    if (o.d) ready[o.d] = fwd ? (o.op === 'LOAD' ? exEnd + 2 : exEnd + 1) : exEnd + 3
  })
  return out
}
/** The same machine moved forward one cycle at a time. */
const step = (ops, fwd) => {
  const n = ops.length
  const st = Array(n).fill(-1) // -1 waiting, 0 IF, 1 ID, 2 EX, 3 MEM, 4 WB, 5 done
  const left = Array(n).fill(0)
  let cy = 0
  while (st.some((x) => x < 5) && cy < 5000) {
    cy++
    const old = [...st]
    const oldLeft = [...left]
    for (let i = 0; i < n; i++) {
      if (old[i] === 5) continue
      if (old[i] === 2 && oldLeft[i] > 1) { left[i]--; continue }
      const to = old[i] + 1
      if (i && to <= 4 && st[i - 1] <= to) continue
      if (to === 0 && i && ops[i - 1].op === 'BNE' && !(old[i - 1] > 2 || (old[i - 1] === 2 && oldLeft[i - 1] === 1))) continue
      if (to === 2) {
        const ok = ops[i].src.every((x) => { let j = -1; for (let q = 0; q < i; q++) if (ops[q].d === x) j = q; if (j < 0) return true; if (!fwd) return old[j] >= 4; return ops[j].op === 'LOAD' ? old[j] >= 3 : old[j] > 2 || (old[j] === 2 && oldLeft[j] === 1) })
        if (!ok) continue
        left[i] = ops[i].lat
      }
      st[i] = to
    }
  }
  return cy - 1
}
F({
  id: 'coa2-pipe-ex', s, tp: 'pipeline', m: 2, w: 1.5, lv: 3, tpl: 'coa.pipecycles', tags: ['pipeline', 'operand-forwarding', 'stalls'], basis: ['cse-2026-1-cs-50', 'cse-2021-2-cs-53', 'cse-2018-cs-50', 'cse-2015-2-cs-44'],
  gen(r) {
    const v = r.pick(['seq', 'seq', 'gain', 'loop', 'loop'])
    const mul = r.int(2, 4)
    const mk = (n, loop) => {
      const ops = []
      const pool = range(1, 9)
      while (ops.length < n) {
        const prev = ops.filter((o) => o.d).map((o) => o.d)
        const srcR = () => (prev.length && r.bool(0.6) ? r.pick(prev.slice(-2)) : r.pick([8, 9]))
        const op = r.pick(['LOAD', 'ADD', 'SUB', 'MUL', 'ADD', 'MUL'])
        const free = pool.filter((x) => !prev.includes(x) && x < 8)
        const d = r.pick(free)
        ops.push({ op, d, src: op === 'LOAD' ? [loop ? 9 : srcR()] : [srcR(), srcR()], lat: op === 'MUL' ? mul : 1 })
      }
      return ops
    }
    const show = (o, i) => `I${i + 1}: ${o.op.padEnd(4)} ${o.op === 'BNE' ? `R${o.src[0]}, R${o.src[1]}, L` : o.op === 'LOAD' ? `R${o.d}, 0(R${o.src[0]})` : o.imm ? `R${o.d}, R${o.src[0]}, #${o.imm}` : `R${o.d}, R${o.src[0]}, R${o.src[1]}`}`
    const base = (fwd) => `An in-order processor has a 5-stage pipeline with the stages IF, ID, EX, MEM and WB. Every stage takes one clock cycle, except that a MUL instruction spends ${mul} cycles in EX. A stage can hold only one instruction at a time, and an instruction that cannot move on keeps its stage. ${fwd === null ? '' : fwd ? 'A result is forwarded to the start of an EX stage: the result of an arithmetic instruction as soon as its EX is complete, and the result of a LOAD as soon as its MEM is complete.' : 'There is no operand forwarding. An operand can be read in ID in the same cycle in which the producing instruction is in WB, but not earlier.'} The first operand is the destination.`
    const con = ['RAW hazard', 'Multi-cycle execution', 'Operand forwarding']
    const table = (ops, S) => tbl(['Instruction', 'IF', 'ID', 'EX', 'MEM', 'WB'], S.map((x, i) => [`I${i + 1} (${ops[i].op})`, x.IF, x.id, x.exEnd > x.ex ? `${x.ex} to ${x.exEnd}` : x.ex, x.mem, x.wb]))
    const cells = (S) => S.map((x, i) => { const c = Array(x.wb - x.IF + 1).fill('-'); const put = (y, z) => { c[y - x.IF] = z }; put(x.IF, 'IF'); put(x.id, 'ID'); for (let y = x.ex; y <= x.exEnd; y++) put(y, 'EX'); put(x.mem, 'MEM'); put(x.wb, 'WB'); return { label: `I${i + 1}`, start: x.IF, cells: c } })
    const raw = (ops) => ops.flatMap((o, i) => [...new Set(o.src)].map((x) => { let j = -1; for (let q = 0; q < i; q++) if (ops[q].d === x) j = q; return j < 0 ? null : `- I${i + 1} needs R${x} from I${j + 1} (${ops[j].op})` })).filter(Boolean)
    if (v === 'loop') {
      const body = mk(r.int(2, 3), true)
      if (!body.some((o) => o.op === 'LOAD')) body[0] = { op: 'LOAD', d: body[0].d, src: [9], lat: 1 }
      body.push({ op: 'ADD', d: 9, src: [9], imm: 4, lat: 1 }, { op: 'BNE', src: [9, 8], lat: 1 })
      const N = r.pick([10, 20, 50, 100])
      const all = range(1, N).flatMap(() => body)
      const S = schedule(all, true)
      const one = S.slice(0, body.length)
      const per = S[body.length].IF - 1
      const total = S.at(-1).wb
      if (!raw(body).length) return this.gen(r)
      const stall = one.at(-1).wb - (body.length + 4)
      return {
        t: `${base(true)} A branch is resolved in its EX stage. The next instruction is fetched only in the cycle after that, whether or not the branch is taken.\n\n${code(`L:  ${body.map(show).join('\n    ')}`, 'text')}\n\nThe loop body is executed ${N} times. The number of clock cycles from the fetch of the first instruction to the completion of the last instruction of the loop is ______.`,
        nat: total, ap: 'Schedule one iteration exactly. The next iteration starts right after the branch is resolved, so all iterations have the same shape and are shifted by a fixed number of cycles.', con: ['Loop on a pipeline', 'Control hazard', 'RAW hazard'], an: { kind: 'pipeline', rows: cells(one) },
        st: [['Dependences inside the body', raw(body).join('\n')], ['Schedule of the first iteration', table(body, one)], ['Distance between iterations', `The branch is in EX in cycle ${one.at(-1).exEnd}, so the next iteration is fetched from cycle ${per + 1} on. Each iteration starts ${per} cycles after the one before. No value has to be waited for across iterations, because all earlier results are ready by then.`], ['Total', `The last iteration starts after $${N - 1} \\times ${per} = ${(N - 1) * per}$ cycles and needs ${one.at(-1).wb} cycles itself: $${(N - 1) * per} + ${one.at(-1).wb} = ${total}$.`]],
        pit: [`Multiplying ${one.at(-1).wb} by ${N} ignores the overlap of the last stages of one iteration with the next one.`, ...(stall ? [`The first iteration alone has ${pl(stall, 'extra cycle')} from ${body.some((o) => o.op === 'MUL') ? 'the long EX stage and the hazards' : 'the hazards'}.`] : [])],
        chk: () => step(all, true),
      }
    }
    const ops = mk(r.int(4, 6), false)
    const deps = raw(ops)
    if (!ops.some((o) => o.op === 'MUL') || deps.length < 2) return this.gen(r)
    const [F1, F0] = [schedule(ops, true), schedule(ops, false)]
    const [a, b] = [F1.at(-1).wb, F0.at(-1).wb]
    const src = code(ops.map(show).join('\n'), 'text')
    if (v === 'gain') {
      if (a === b) return this.gen(r)
      return {
        t: `${base(null).replace(' .', '.').replace('  ', ' ')}\n\n${src}\n\nDesign P has no operand forwarding: an operand can be read in ID in the same cycle in which the producing instruction is in WB, but not earlier. Design Q forwards a result to the start of an EX stage: from an arithmetic instruction as soon as its EX is complete, and from a LOAD as soon as its MEM is complete. The number of clock cycles that Q saves over P for this sequence is ______.`,
        nat: b - a, ap: 'Schedule the sequence twice with the two rules. The long EX stage of MUL delays the followers in both designs.', con,
        st: [['RAW dependences', deps.join('\n')], ['Design P, without forwarding', table(ops, F0)], ['Design Q, with forwarding', table(ops, F1)], ['Difference', `P needs ${b} cycles and Q needs ${a} cycles: $${b} - ${a} = ${b - a}$.`]], pit: ['Forwarding does not remove the wait for a busy EX stage, and it leaves one stall after a LOAD whose value is used at once.'], chk: () => step(ops, false) - step(ops, true),
      }
    }
    const fwd = r.bool(0.7)
    const S = fwd ? F1 : F0
    const key = S.at(-1).wb
    const ideal = ops.length + 4
    const ex = sum(ops.map((o) => o.lat - 1))
    return {
      t: `${base(fwd)}\n\n${src}\n\nThe number of clock cycles needed to complete this sequence is ______.`, nat: key, ap: 'Fill the timetable one instruction at a time. EX can start when the ID stage is done, the EX stage is free and all operands are available.', con: fwd ? con : ['RAW hazard', 'Multi-cycle execution', 'Stalls'], an: { kind: 'pipeline', rows: cells(S) },
      st: [['RAW dependences', deps.join('\n')], ['When an operand is available', fwd ? 'After an arithmetic instruction, the consumer can start EX in the next cycle after the EX of the producer ends. After a LOAD it can start one cycle later than that.' : 'The consumer finishes ID in the WB cycle of the producer at the earliest, so its EX starts in the cycle after that WB.'], ['Timetable', table(ops, S)], ['Total', `The last WB is in cycle **${key}**. Without hazards and with one-cycle EX stages it would be ${ideal}.`]],
      pit: [`Adding only the ${ex} extra EX cycles of MUL to ${ideal} gives ${ideal + ex}. This is ${ideal + ex === key ? 'right here only because no other stall appears' : 'not enough, because the data hazards add stalls'}.`], chk: () => step(ops, fwd),
    }
  },
})

/* ── Branch prediction and CPI ── */
F({
  id: 'coa2-bpred', s, tp: 'pipeline', m: 2, w: 1.3, tpl: 'coa.pipespeed', tags: ['branch-prediction', 'branch-penalty', 'cpi'], basis: ['cse-2024-2-cs-48', 'cse-2020-cs-43', 'cse-2014-3-cs-43', 'cse-2026-2-cs-47'],
  gen(r) {
    const b = r.pick([10, 15, 20, 25, 30])
    const v = r.pick(['cpi', 'need', 'swap', 'deep', 'static'])
    const con = ['Branch prediction', 'CPI']
    const pen = r.int(2, 12)
    const acc = r.pick([80, 85, 90, 92, 95])
    if (v === 'cpi') {
      const [ld, use, st] = [r.pick([20, 25, 30]), r.pick([20, 30, 40, 50]), r.pick([1, 2])]
      const key = 1 + (b / 100) * (1 - acc / 100) * pen + (ld / 100) * (use / 100) * st
      return {
        t: `A pipelined processor has a CPI of 1 when there are no stalls. In a program, ${b}% of the instructions are branches and ${ld}% are loads. The branch predictor is correct for ${acc}% of the branches. A correctly predicted branch causes no stall, and a mispredicted one causes ${pen} stall cycles. For ${use}% of the loads, the next instruction needs the loaded value and is stalled for ${pl(st, 'cycle')}. There are no other stalls. The average CPI is ______.`, nat: { v: key, dp: 3 }, ap: 'Average CPI = ideal CPI + average number of stall cycles per instruction. Each kind of stall contributes (how often) × (how long).', con,
        st: [['Branch stalls', `Of the branches, ${100 - acc}% are mispredicted: $${b / 100} \\times ${fx(1 - acc / 100)} \\times ${pen} = ${fx((b / 100) * (1 - acc / 100) * pen, 5)}$`], ['Load stalls', `$${ld / 100} \\times ${use / 100} \\times ${st} = ${fx((ld / 100) * (use / 100) * st, 5)}$`], ['CPI', `$1 + ${fx((b / 100) * (1 - acc / 100) * pen, 5)} + ${fx((ld / 100) * (use / 100) * st, 5)} = ${fx(key, 4)}$`]], pit: ['Use the share of wrong predictions, not the accuracy.'], chk: () => { const N = 1e6; return (N + (((N * b) / 100) * (100 - acc) * pen) / 100 + (((N * ld) / 100) * use * st) / 100) / N },
      }
    }
    if (v === 'need') {
      const a = r.pick([80, 84, 88, 90, 92, 95, 96])
      const c = 1 + (b / 100) * (1 - a / 100) * pen
      if (Math.abs(c * 1000 - Math.round(c * 1000)) > 1e-7) return this.gen(r)
      return {
        t: `In a pipelined processor every instruction takes one cycle, except that a mispredicted branch adds ${pen} stall cycles. Branches make up ${b}% of the instructions. The smallest prediction accuracy, in percent, for which the average CPI is at most ${fx(c, 4)} is ______.`, nat: a, ap: 'Write the CPI with the unknown misprediction rate and solve the inequality.', con,
        st: [['Allowed stall cycles per instruction', `$${fx(c, 4)} - 1 = ${fx(c - 1, 4)}$`], ['Allowed misprediction rate', `$${b / 100} \\times x \\times ${pen} \\le ${fx(c - 1, 4)}$ gives $x \\le ${fx(1 - a / 100, 4)}$.`], ['Accuracy', `$1 - ${fx(1 - a / 100, 4)} = ${a / 100}$, that is ${a}%.`]], pit: [`The value ${100 - a}% is the misprediction rate. The question asks for the accuracy.`], chk: () => { for (let x = 0; x <= 100; x++) if ((b * (100 - x) * pen) / 1e4 <= c - 1 + 1e-9) return x; return NaN },
      }
    }
    if (v === 'swap') {
      const [a1, a2] = [r.pick([70, 75, 80, 85]), r.pick([90, 92, 95, 98])]
      const slow = r.pick([0, 2, 4, 5])
      const [c1, c2] = [a1, a2].map((a) => 1 + (b / 100) * (1 - a / 100) * pen)
      const key = c1 / (c2 * (1 + slow / 100))
      return {
        t: `A pipelined processor has a CPI of 1 without stalls. Branches are ${b}% of all instructions, and each mispredicted branch costs ${pen} stall cycles. The present predictor is correct for ${a1}% of the branches. A new predictor is correct for ${a2}% of them${slow ? `, but it makes the clock cycle ${slow}% longer` : ' and does not change the clock'}. The speedup of the processor with the new predictor over the present one is ______.`, nat: { v: key, dp: 3 }, ap: 'The number of instructions is the same, so compare CPI × clock cycle time for the two designs.', con: [...con, 'Speedup'],
        st: [['Present design', `CPI $= 1 + ${b / 100} \\times ${fx(1 - a1 / 100)} \\times ${pen} = ${fx(c1, 4)}$`], ['New design', `CPI $= 1 + ${b / 100} \\times ${fx(1 - a2 / 100)} \\times ${pen} = ${fx(c2, 4)}$${slow ? `, and with the longer cycle $${fx(c2, 4)} \\times ${1 + slow / 100} = ${fx(c2 * (1 + slow / 100), 4)}$ old cycles per instruction` : ''}`], ['Speedup', `$$\\frac{${fx(c1, 4)}}{${fx(c2 * (1 + slow / 100), 4)}} = ${fx(key, 4)}$$${key < 1 ? ' The new design is slower.' : ''}`]], pit: [slow ? 'A better CPI alone does not decide. The clock cycle also changes.' : 'Speedup is old time divided by new time.'], chk: () => { const T_ = (a, c) => { const N = 1e6; return (N + ((N * b) / 100) * ((100 - a) / 100) * pen) * c }; return T_(a1, 100) / T_(a2, 100 + slow) },
      }
    }
    if (v === 'deep') {
      const logic = r.pick([10, 12, 15, 16, 20])
      const lat = r.pick([0.2, 0.25, 0.5])
      const [k1, k2] = r.pick([[5, 10], [5, 8], [5, 12], [8, 16], [10, 20]])
      const [p1, p2] = [r.int(2, 4), r.int(6, 14)]
      const t = (k, p) => (1 + (b / 100) * (1 - acc / 100) * p) * (logic / k + lat)
      const key = t(k1, p1) / t(k2, p2)
      return {
        t: `The logic of a processor takes ${logic} ns for one instruction and can be divided into any number of pipeline stages with equal delays. Each pipeline register adds ${lat} ns to the clock cycle. Design P has ${k1} stages and a penalty of ${p1} cycles for a mispredicted branch. Design Q has ${k2} stages and a penalty of ${p2} cycles. In both designs, ${b}% of the instructions are branches, ${acc}% of the branches are predicted correctly without any stall, and there are no other stalls. For a very large number of instructions, the speedup of Q over P is ______.`, nat: { v: key, dp: 2 }, ap: 'A deeper pipeline has a shorter clock cycle but a larger branch penalty. Compare the average time per instruction.', con: [...con, 'Pipeline depth'],
        st: [['Clock cycles', `P: $${logic}/${k1} + ${lat} = ${fx(logic / k1 + lat, 4)}$ ns. Q: $${logic}/${k2} + ${lat} = ${fx(logic / k2 + lat, 4)}$ ns.`], ['CPI', `P: $1 + ${b / 100} \\times ${fx(1 - acc / 100)} \\times ${p1} = ${fx(1 + (b / 100) * (1 - acc / 100) * p1, 4)}$. Q: $1 + ${b / 100} \\times ${fx(1 - acc / 100)} \\times ${p2} = ${fx(1 + (b / 100) * (1 - acc / 100) * p2, 4)}$.`], ['Time per instruction', `P: ${fx(t(k1, p1), 4)} ns. Q: ${fx(t(k2, p2), 4)} ns.`], ['Speedup', `$$\\frac{${fx(t(k1, p1), 4)}}{${fx(t(k2, p2), 4)}} = ${fx(key, 4)}$$`]], pit: [`The ratio of the depths, ${fx(k2 / k1)}, is an upper bound that ignores the registers and the branches.`], chk: () => { const N = 1e7; const T_ = (k, p) => (N + ((N * b) / 100) * ((100 - acc) / 100) * p) * (logic + lat * k) / k; return T_(k1, p1) / T_(k2, p2) },
      }
    }
    const tk = r.pick([55, 60, 65, 70, 75, 80])
    const [pt, pn] = [r.pick([1, 2]), r.int(3, 6)]
    // Predict not taken: taken costs pn. Predict taken: taken costs pt (target), not taken costs pn.
    const cN = 1 + (b / 100) * (tk / 100) * pn
    const cT = 1 + (b / 100) * ((tk / 100) * pt + (1 - tk / 100) * pn)
    const key = Math.abs(cN - cT)
    if (key < 0.01) return this.gen(r)
    return {
      t: `A pipelined processor has a CPI of 1 without stalls. Conditional branches are ${b}% of all instructions, and ${tk}% of them are taken. Two static schemes are compared. Scheme N predicts every branch as not taken: a branch that is not taken costs nothing extra, and a taken one costs ${pn} stall cycles. Scheme T predicts every branch as taken: a taken branch costs ${pl(pt, 'stall cycle')}, because the target address has to be computed, and a branch that is not taken costs ${pn} stall cycles. The absolute difference between the average CPIs of the two schemes is ______.`, nat: { v: key, dp: 3 }, ap: 'For each scheme, find the average number of stall cycles per branch. Then multiply the difference by the share of branches.', con: ['Static branch prediction', 'CPI'],
      st: [['Scheme N', `Stalls per branch: $${tk / 100} \\times ${pn} = ${fx((tk / 100) * pn, 4)}$. CPI $= 1 + ${b / 100} \\times ${fx((tk / 100) * pn, 4)} = ${fx(cN, 4)}$.`], ['Scheme T', `Stalls per branch: $${tk / 100} \\times ${pt} + ${fx(1 - tk / 100)} \\times ${pn} = ${fx((tk / 100) * pt + (1 - tk / 100) * pn, 4)}$. CPI $= ${fx(cT, 4)}$.`], ['Difference', `$|${fx(cN, 4)} - ${fx(cT, 4)}| = ${fx(key, 4)}$. Scheme ${cN < cT ? 'N' : 'T'} is better here.`]], pit: ['A correct "taken" prediction is not free here. It still costs the time to find the target.'], chk: () => { const N = 1e6; const B = (N * b) / 100; const t = (B * tk) / 100; return Math.abs(t * pn - (t * pt + (B - t) * pn)) / N },
    }
  },
})

/* ── Interleaved memory: addresses and strides ── */
F({
  id: 'coa2-bank', s, tp: 'memory', m: 2, w: 1.2, tpl: 'coa.memchip', tags: ['memory-interleaving', 'memory-organization', 'bandwidth'], basis: ['cse-2019-cs-2', 'cse-2023-cs-32', 'cse-2013-cs-46'],
  gen(r) {
    const M = r.pick([4, 8, 8, 16])
    const v = r.pick(['stride', 'stride', 'stride', 'addr', 'addr', 'same'])
    const con = ['Low-order interleaving', 'Memory banks']
    if (v === 'addr') {
      const size = 2 ** r.int(9, 13)
      const per = size / M
      const lo = r.bool(0.6)
      const x = r.int(per, size - 1)
      const [bk, off] = lo ? [x % M, Math.floor(x / M)] : [Math.floor(x / per), x % per]
      const [bk2, off2] = lo ? [Math.floor(x / per), x % per] : [x % M, Math.floor(x / M)]
      if (bk === off || bk === bk2 || off === off2) return this.gen(r)
      const W = lg(size)
      const say = (a, c) => `Bank ${a}, address ${c}`
      return {
        t: `A word-addressable memory of ${size} words is built from ${M} banks of ${per} words each. The banks are numbered 0 to ${M - 1}, and the addresses inside a bank are 0 to ${per - 1}. The ${lg(M)} ${lo ? 'least' : 'most'} significant bits of the ${W}-bit memory address select the bank, and the other bits give the address inside the bank. Where is the word with the decimal address ${x} stored?`,
        mcq: { c: [say(bk, off), `$${x} = ${lo ? `${off} \\times ${M} + ${bk}` : `${bk} \\times ${per} + ${off}`}$.`], w: [[say(bk2, off2), `This uses the ${lo ? 'most' : 'least'} significant bits for the bank.`], [say(bk, off2), 'The bank is right, but the address inside the bank is taken from the other scheme.'], [say(bk2, off), 'The address inside the bank is right, but the bank number is taken from the other scheme.'], [say((bk + 1) % M, off), 'This counts the banks from 1 instead of 0.']] },
        ap: 'Split the binary address into a bank field and a field for the address inside the bank. In decimal this is a division with remainder.', con: [lo ? 'Low-order interleaving' : 'High-order interleaving', 'Address fields'],
        st: [['Field widths', `Bank: $\\log_2 ${M} = ${lg(M)}$ bits. Address inside the bank: $\\log_2 ${per} = ${lg(per)}$ bits.`], ['Split the address', `$${x} = ${bin(x, W)}_2$, which splits into ${lo ? `$${bin(x, W).slice(0, -lg(M))}\\;|\\;${bin(x, W).slice(-lg(M))}$ (address inside the bank, bank)` : `$${bin(x, W).slice(0, lg(M))}\\;|\\;${bin(x, W).slice(lg(M))}$ (bank, address inside the bank)`}.`], ['Read the fields', `Bank ${bk}, address ${off} inside the bank.`]],
        pit: [lo ? 'With the least significant bits as the bank number, consecutive addresses are in different banks.' : 'With the most significant bits as the bank number, consecutive addresses stay in the same bank.'],
        chk: () => { let [b, o] = [0, 0]; for (let i = 0; i < x; i++) { if (lo) { b++; if (b === M) { b = 0; o++ } } else { o++; if (o === per) { o = 0; b++ } } } return b === bk && o === off },
      }
    }
    const S = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, M, M + 1])
    const busy = r.pick([M / 2, M, M, M + 2, 2 * M].filter((x) => x >= 3))
    const n = r.pick([8, 12, 16, 20, 32, 64])
    const a0 = r.int(0, 9)
    const sim = (str) => { const free = Array(M).fill(1); let t = 0; const rows = []; for (let i = 0; i < n; i++) { const b = (a0 + i * str) % M; const st = Math.max(t + 1, free[b]); free[b] = st + busy; rows.push([a0 + i * str, b, st, st + busy - 1]); t = st } return rows }
    const rows = sim(S)
    const total = rows.at(-1)[3]
    const d = M / gcd(M, S)
    const intro = `A memory has ${M} banks with low-order interleaving: the word with address $x$ is in bank $x \\bmod ${M}$. A bank is busy for ${busy} clock cycles with each access, and it cannot accept another access during this time. The processor issues the accesses in order, at most one in each cycle, and an access waits until its bank is free.`
    if (v === 'same') {
      const S2 = r.pick([1, 3, 5].filter((x) => x !== S))
      const t2 = sim(S2).at(-1)[3]
      if (t2 >= total) return this.gen(r)
      return {
        t: `${intro} A vector of ${n} elements is read. In layout P its elements are at the addresses ${a0}, ${a0 + S}, ${a0 + 2 * S}, … (stride ${S}), and in layout Q at the addresses ${a0}, ${a0 + S2}, ${a0 + 2 * S2}, … (stride ${S2}). Time is counted from the start of the first access to the end of the last one. Layout Q needs ______ clock cycles fewer than layout P.`, nat: total - t2, ap: 'Find how many different banks each stride visits before it comes back to the first one. Few banks mean long waits.', con: [...con, 'Stride'],
        st: [S, S2].map((z, i) => { const dd = M / gcd(M, z); const y = i ? t2 : total; return [`Layout ${'PQ'[i]}, stride ${z}`, `It visits $${M}/\\gcd(${M}, ${z}) = ${dd}$ ${dd === 1 ? 'bank, always the same one' : 'different banks in turn'}. ${n <= dd ? `All ${n} accesses go to different banks, so there are no waits: $${n} - 1 + ${busy} = ${y}$ cycles.` : dd >= busy ? `This is at least the busy time ${busy}, so there are no waits: $${n} - 1 + ${busy} = ${y}$ cycles.` : `This is less than the busy time ${busy}, so each round of ${pl(dd, 'access')} `.replace('accesss', 'accesses') + `takes ${busy} cycles. The last access starts in cycle ${y - busy + 1} and ends in cycle ${y}.`}`] }).concat([['Difference', `$${total} - ${t2} = ${total - t2}$`]]),
        pit: ['A stride that shares a factor with the number of banks leaves some banks unused.'],
        chk: () => { const f = (z) => { const until = Array(M).fill(0); let [i, c, end] = [0, 0, 0]; while (i < n) { c++; const b = (a0 + i * z) % M; if (until[b] < c) { until[b] = c + busy - 1; end = until[b]; i++ } } return end }; return f(S) - f(S2) },
      }
    }
    const full = Math.floor((n - 1) / d)
    const rem = (n - 1) % d
    return {
      t: `${intro} A program reads ${n} words at the addresses ${a0}, ${a0 + S}, ${a0 + 2 * S}, …, ${a0 + (n - 1) * S}. The number of clock cycles from the start of the first access to the end of the last access is ______.`, nat: total, ap: 'Find how many accesses pass before the first bank is needed again. Compare this number with the busy time of a bank.', con: [...con, 'Stride'],
      st: [['Banks that are visited', `The stride is ${S}, so the bank numbers repeat after $${M}/\\gcd(${M}, ${S}) = ${d}$ access${d > 1 ? 'es' : ''}: ${range(0, Math.min(d, 8) - 1).map((i) => rows[i][1]).join(', ')}${d > 8 ? ', …' : ''}.`], ['The first accesses', tbl(['Address', 'Bank', 'Starts in cycle', 'Ends in cycle'], rows.slice(0, Math.min(n, d + 2, 7)))],
        n <= d ? ['No waiting', `All ${n} accesses go to different banks. So one access starts in every cycle, and the last one starts in cycle ${n}.`] : d >= busy ? ['No waiting', `A bank is needed again after ${d} cycles, and it is busy for only ${busy}. So one access starts in every cycle, and the last one starts in cycle ${n}.`] : ['Waiting', `The first bank is needed again after ${pl(d, 'cycle')}, but it is busy for ${busy}. So the accesses go in rounds of ${d}, and a round starts every ${busy} cycles. Access ${n} is number ${rem + 1} in round ${full + 1}, so it starts in cycle $${full} \\times ${busy} + ${rem} + 1 = ${full * busy + rem + 1}$.`],
        ['Total', `The last access ends ${busy - 1} cycles after the cycle in which it starts: cycle $${total - busy + 1} + ${busy} - 1 = ${total}$.`]],
      pit: [d < M ? `Only ${d} of the ${M} banks take${d === 1 ? 's' : ''} part, because the stride ${S} and the number of banks ${M} have a common factor.` : 'All the banks are used in turn, because the stride has no common factor with the number of banks.'],
      chk: () => { const until = Array(M).fill(0); let [i, c, end] = [0, 0, 0]; while (i < n) { c++; const b = (a0 + i * S) % M; if (until[b] < c) { until[b] = c + busy - 1; end = until[b]; i++ } } return end },
    }
  },
})
