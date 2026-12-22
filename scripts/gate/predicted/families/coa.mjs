/* Computer Organization and Architecture: predicted question families. */
import { F, pool, R, k, tbl, bin, range, sum, fx, lg, mb, code } from '../lib.mjs'
const s = 'coa'
const hex = (n, w) => '0x' + n.toString(16).toUpperCase().padStart(w, '0')

F({
  id: 'coa-tag', s, tp: 'cache', m: 2, tpl: 'coa.addrsplit', tags: ['cache', 'address-split', 'set-associative'], basis: ['cse-2026-1-cs-28', 'cse-2025-1-cs-26', 'cse-2023-cs-54', 'cse-2025-2-cs-29'],
  gen(r) {
    const c = r.int(13, 20)
    const b = r.int(4, 7)
    const w = r.int(0, 4)
    const a = r.pick([32, 36, 40, 24, 30].filter((x) => x > c + 4))
    const set = c - b - w
    const tag = a - set - b
    const way = w ? `${2 ** w}-way set-associative` : 'direct-mapped'
    const v = r.pick(['tag', 'tagmem', 'dir', 'inv'])
    const split = { kind: 'bits', rows: [{ label: `${a}-bit address`, fields: [{ bits: 'x'.repeat(tag), label: `tag ${tag}`, tone: 'cat1' }, { bits: 'x'.repeat(set), label: `${w ? 'set' : 'line'} ${set}`, tone: 'cat2' }, { bits: 'x'.repeat(b), label: `offset ${b}`, tone: 'cat3' }] }] }
    const base = [
      ['Block offset', `Block size $${2 ** b} = 2^{${b}}$ bytes, so the offset takes ${b} bits.`],
      [w ? 'Set index' : 'Line index', `Number of ${w ? 'sets' : 'lines'} $= \\dfrac{2^{${c}}}{2^{${b}}${w ? ` \\times 2^{${w}}` : ''}} = 2^{${set}}$, so the index takes ${set} bits.`],
      ['Tag', `$${a} - ${set} - ${b} = ${tag}$ bits.`],
    ]
    const common = { ap: 'Split the address as tag | index | offset. Offset comes from the block size, index from the number of sets, and the tag is whatever is left.', con: ['Address split', 'Set-associative mapping'], an: split }
    if (v === 'tag') return { ...common, t: `A processor generates ${a}-bit byte addresses. It uses a ${mb(2 ** c)} ${way} cache with a block size of ${2 ** b} bytes. The number of bits in the TAG field of an address is ______.`, nat: tag, st: base, pit: ['Do not divide by the associativity twice: the index counts sets, not lines.'] }
    if (v === 'inv') return { ...common, t: `A processor generates ${a}-bit byte addresses and uses a ${way} cache with a block size of ${2 ** b} bytes. The TAG field of an address has ${tag} bits. The size of the cache data memory, in KB (1 KB = 1024 bytes), is ______.`, nat: 2 ** (c - 10), ap: 'Work backwards: the index bits are what is left after the tag and the offset. Sets × ways × block size gives the capacity.', st: [base[0], ['Index bits', `$${a} - ${tag} - ${b} = ${set}$, so there are $2^{${set}}$ ${w ? 'sets' : 'lines'}.`], ['Capacity', `$$2^{${set}} \\times ${w ? `2^{${w}} \\times ` : ''}2^{${b}} = 2^{${c}} \\text{ bytes} = ${2 ** (c - 10)} \\text{ KB}$$`]], pit: ['Capacity counts data only; tag bits are extra.'] }
    const bits = r.pick([[1, 'one valid bit'], [2, 'one valid bit and one dirty bit'], [3, 'one valid bit, one dirty bit and one replacement bit']])
    const lines = 2 ** (c - b)
    if (v === 'tagmem') return { ...common, t: `A processor generates ${a}-bit byte addresses. It uses a ${mb(2 ** c)} ${way} cache with a block size of ${2 ** b} bytes. Along with its tag, each cache line stores ${bits[1]}. The total size of this tag memory, in kilobits (1 kilobit = 1024 bits), is ______.`, nat: { v: ((tag + bits[0]) * lines) / 1024, dp: Number.isInteger(((tag + bits[0]) * lines) / 1024) ? 0 : 2 }, st: [...base, ['Tag memory', `There are $2^{${c}} / 2^{${b}} = 2^{${c - b}}$ lines, each with $${tag} + ${bits[0]} = ${tag + bits[0]}$ bits: $$2^{${c - b}} \\times ${tag + bits[0]} \\text{ bits} = ${((tag + bits[0]) * lines) / 1024} \\text{ kilobits}$$`]], pit: ['One tag is kept per line, not per set.'] }
    const w2 = w + r.int(1, 2)
    return { ...common, t: `The TAG field of a ${mb(2 ** c)} ${way} cache with ${2 ** b}-byte blocks is ${tag} bits long. The cache is redesigned as a ${2 ** w2}-way set-associative cache with the same capacity and the same block size, for the same address length. The number of TAG bits in the new design is ______.`, nat: tag + w2 - w, ap: 'With capacity and block size fixed, every doubling of the associativity halves the number of sets, moving one bit from the index to the tag.', st: [['What stays the same', `The offset stays ${b} bits and the address length does not change.`], ['What changes', `The number of sets drops from $2^{${set}}$ to $2^{${set - w2 + w}}$, so the index loses ${w2 - w} bit${w2 - w > 1 ? 's' : ''}.`], ['New tag', `$${tag} + ${w2 - w} = ${tag + w2 - w}$ bits.`]], sc: 'Tag bits grow by $\\log_2$(new ways / old ways).' }
  },
})
F({
  id: 'coa-map', s, tp: 'cache', m: 1, tpl: 'coa.addrsplit', tags: ['cache', 'direct-mapped', 'set-index'], basis: ['cse-2026-2-cs-46', 'cse-2021-2-cs-19'],
  gen(r) {
    const b = r.int(4, 6)
    const set = r.int(5, 8)
    const w = r.int(0, 2)
    const A = r.int(2 ** 14, 2 ** 16 - 1)
    const idx = (A >> b) % 2 ** set
    return {
      t: `A byte-addressable machine uses 16-bit addresses and a ${w ? `${2 ** w}-way set-associative` : 'direct-mapped'} cache with ${2 ** set} ${w ? 'sets' : 'lines'} and a block size of ${2 ** b} bytes. The byte at address ${k(hex(A, 4))} maps to cache ${w ? 'set' : 'line'} number ______, where numbering starts from 0 and the number is in decimal.`,
      nat: idx,
      ap: 'Drop the offset bits, then keep the low index bits of what is left.',
      con: ['Address split', 'Cache index'],
      an: { kind: 'bits', rows: [{ label: hex(A, 4), fields: [{ bits: bin(A, 16).slice(0, 16 - set - b), label: 'tag', tone: 'cat1' }, { bits: bin(idx, set), label: w ? 'set' : 'line', tone: 'accent' }, { bits: bin(A, b), label: 'offset', tone: 'cat3' }] }] },
      st: [['Binary form', `${k(hex(A, 4))} = ${k(bin(A, 16))}`], ['Split the address', `Offset ${b} bits, index ${set} bits, tag ${16 - set - b} bits: ${k(`${bin(A, 16).slice(0, 16 - set - b)} | ${bin(idx, set)} | ${bin(A, b)}`)}.`], ['Read the index', `$(${bin(idx, set)})_2 = ${idx}$.`]],
      ver: `By arithmetic: block number $\\lfloor ${A} / ${2 ** b} \\rfloor = ${A >> b}$ and $${A >> b} \\bmod ${2 ** set} = ${idx}$.`,
      chk: () => Math.floor(A / 2 ** b) % 2 ** set,
    }
  },
})
F({
  id: 'coa-amat2', s, tp: 'cache', m: 2, tpl: 'coa.amat', tags: ['cache', 'amat', 'multilevel-cache'], basis: ['cse-2025-1-cs-43', 'cse-2025-2-cs-45', 'cse-2022-cs-23'],
  gen(r) {
    const [t1, t2, tm] = [r.int(1, 3), r.int(8, 20), r.pick([80, 100, 120, 150, 200])]
    const [m1, m2] = [r.pick([5, 8, 10, 12, 20]), r.pick([10, 20, 25, 40])]
    const v = t1 + (m1 / 100) * (t2 + (m2 / 100) * tm)
    const inv = r.bool(0.4)
    if (inv) return {
      t: `A system has two levels of cache, L1 and L2, and a main memory. The access times of L1, L2 and main memory are ${t1} ns, ${t2} ns and ${tm} ns. L2 is accessed only after a miss in L1, and main memory only after a miss in L2. The miss rate of L1 is ${m1}% and the average memory access time is ${fx(v, 4)} ns. The local miss rate of L2, in percent, is ______.`,
      nat: m2,
      ap: 'Write the average access time as a nested expression and solve for the one unknown.',
      con: ['AMAT', 'Local miss rate'],
      st: [['Write the AMAT', `$$T = t_1 + m_1 (t_2 + m_2 t_m)$$ $$${fx(v, 4)} = ${t1} + ${m1 / 100}\\,(${t2} + ${tm}\\,m_2)$$`], ['Isolate the bracket', `$$${t2} + ${tm}\\,m_2 = \\frac{${fx(v - t1, 4)}}{${m1 / 100}} = ${fx((v - t1) / (m1 / 100), 4)}$$`], ['Solve', `$$m_2 = \\frac{${fx((v - t1) / (m1 / 100) - t2, 4)}}{${tm}} = ${m2 / 100}$$ which is ${m2}%.`]],
      pit: ['The global miss rate is $m_1 m_2$. The question asks for the local one: misses in L2 divided by accesses to L2.'],
      chk: () => Math.round((((v - t1) / (m1 / 100) - t2) / tm) * 1e6) / 1e4,
    }
    return {
      t: `A system has two levels of cache, L1 and L2, and a main memory. The access times of L1, L2 and main memory are ${t1} ns, ${t2} ns and ${tm} ns. L2 is accessed only after a miss in L1, and main memory only after a miss in L2. The miss rate of L1 is ${m1}% and the local miss rate of L2 is ${m2}%. The average memory access time, in ns, is ______.`,
      nat: { v, dp: 2, unit: 'ns' },
      ap: 'Every access pays for L1. Only the misses pay for L2, and only the misses of L2 pay for main memory.',
      con: ['AMAT', 'Local miss rate'],
      st: [['Cost of an L1 miss', `$t_2 + m_2 t_m = ${t2} + ${m2 / 100} \\times ${tm} = ${fx(t2 + (m2 / 100) * tm, 4)}$ ns`], ['Average access time', `$$${t1} + ${m1 / 100} \\times ${fx(t2 + (m2 / 100) * tm, 4)} = ${fx(v, 4)} \\text{ ns}$$`]],
      pit: ['The miss rate of L2 is given per access to L2 (local). If it were global, it would not be multiplied by the miss rate of L1.'],
      ver: `Out of 1000 accesses: 1000 pay ${t1} ns, ${m1 * 10} pay ${t2} ns more and ${fx((m1 * m2) / 10, 3)} pay ${tm} ns more. Total ${fx(1000 * v, 2)} ns, or ${fx(v, 4)} ns each.`,
      chk: () => (1000 * t1 + m1 * 10 * t2 + ((m1 * m2) / 10) * tm) / 1000,
    }
  },
})
F({
  id: 'coa-cpi-stall', s, tp: 'perf', m: 2, tpl: 'coa.perf', tags: ['cpi', 'memory-stalls', 'cache'], basis: ['cse-2024-1-cs-46', 'cse-2025-2-cs-51'],
  gen(r) {
    const cpi = r.pick([1, 1.5, 2])
    const ls = r.pick([20, 25, 30, 40])
    const [mi, md] = [r.pick([1, 2, 3]), r.pick([4, 5, 6, 8])]
    const pen = r.pick([50, 60, 80, 100])
    const st = (mi / 100) * pen + (ls / 100) * (md / 100) * pen
    const v = (cpi + st) / cpi
    return {
      t: `A processor has a CPI of ${cpi} when there are no memory stalls. In a program, ${ls}% of the instructions are loads and stores. The miss rate of the instruction cache is ${mi}% and that of the data cache is ${md}%, and the miss penalty is ${pen} cycles for both. The ratio of the execution time with these caches to the execution time with perfect caches (no misses) is ______.`,
      nat: { v, dp: 2 },
      ap: 'Execution time is proportional to CPI. Every instruction is fetched, so instruction misses apply to all of them; data misses apply only to loads and stores.',
      con: ['CPI', 'Memory stall cycles'],
      st: [['Instruction-fetch stalls', `$${mi / 100} \\times ${pen} = ${fx((mi / 100) * pen, 3)}$ cycles per instruction`], ['Data stalls', `$${ls / 100} \\times ${md / 100} \\times ${pen} = ${fx((ls / 100) * (md / 100) * pen, 3)}$ cycles per instruction`], ['Effective CPI', `$${cpi} + ${fx((mi / 100) * pen, 3)} + ${fx((ls / 100) * (md / 100) * pen, 3)} = ${fx(cpi + st, 3)}$`], ['Ratio', `$$\\frac{${fx(cpi + st, 3)}}{${cpi}} = ${fx(v, 3)}$$`]],
      pit: ['Forgetting that every instruction, including loads and stores, is itself fetched through the instruction cache.'],
      chk: () => { const n = 1e6; return (n * cpi + n * mi * pen / 100 + n * ls * md * pen / 1e4) / (n * cpi) },
    }
  },
})
F({
  id: 'coa-amdahl', s, tp: 'perf', m: 2, tpl: 'coa.perf', tags: ['amdahls-law', 'speedup'], basis: ['cse-2024-1-cs-45', 'cse-2014-1-cs-55'],
  gen(r) {
    const p = r.pick([60, 70, 75, 80, 90])
    const c = r.pick([4, 5, 8, 10])
    const T = r.pick([100, 200, 400])
    const o = r.pick([2, 4, 5])
    const v = T * (1 - p / 100) + (T * p) / 100 / c + o * (c - 1)
    const ask = r.bool()
    return {
      t: `A program takes ${T} ms on a single core. ${p}% of this time is spent in code that can be divided equally among the cores of a multicore processor; the rest is sequential. Running on $n$ cores also adds an overhead of ${o} ms for every core beyond the first. The ${ask ? 'speedup' : 'execution time, in ms,'} obtained with ${c} cores is ______.`,
      nat: ask ? { v: T / v, dp: 2 } : { v, dp: 2, unit: 'ms' },
      ap: "Amdahl's law with an overhead term: the sequential part stays, the parallel part shrinks by the number of cores, and the overhead is added.",
      con: ["Amdahl's law", 'Parallel overhead'],
      st: [['Split the time', `Sequential: $${fx(T * (1 - p / 100))}$ ms. Parallel: $${fx((T * p) / 100)}$ ms.`], ['Parallel part on all cores', `$${fx((T * p) / 100)} / ${c} = ${fx((T * p) / 100 / c, 3)}$ ms`], ['Overhead', `$${o} \\times (${c} - 1) = ${o * (c - 1)}$ ms`], ['Total time', `$${fx(T * (1 - p / 100))} + ${fx((T * p) / 100 / c, 3)} + ${o * (c - 1)} = ${fx(v, 3)}$ ms`], ...(ask ? [['Speedup', `$$\\frac{${T}}{${fx(v, 3)}} = ${fx(T / v, 3)}$$`]] : [])],
      pit: ['The overhead applies to the extra cores only, so multiply by $n - 1$, not $n$.'],
    }
  },
})
F({
  id: 'coa-opcode', s, tp: 'isa', m: 2, tpl: 'coa.opcode', tags: ['instruction-format', 'opcode', 'registers'], basis: ['cse-2025-1-cs-27', 'cse-2024-2-cs-47', 'cse-2024-2-cs-51', 'cse-2026-2-cs-34'],
  gen(r) {
    const L = r.pick([16, 24, 32])
    const g = r.pick(L === 16 ? [8, 16] : [16, 32, 64])
    const rb = lg(g)
    const v = r.pick(['imm', 'expand', 'expand'])
    if (v === 'imm') {
      const n = r.int(35, 120)
      const ob = Math.ceil(Math.log2(n))
      const nr = L - ob - 2 * rb >= 3 && L > 16 ? 2 : 1
      const im = L - ob - nr * rb
      const signed = r.bool()
      return {
        t: `A processor has ${g} general-purpose registers and ${n} distinct instructions. Every instruction is ${L} bits long and contains an opcode, ${nr === 2 ? 'two register operands' : 'one register operand'} and an immediate operand. The opcode has a fixed length that is as short as possible. If the immediate operand is ${signed ? "a signed integer in 2's complement form" : 'an unsigned integer'}, its largest possible value is ______.`,
        nat: signed ? 2 ** (im - 1) - 1 : 2 ** im - 1,
        ap: 'Give the opcode and register fields their minimum widths; the immediate gets all the bits that remain.',
        con: ['Instruction format', 'Field widths'],
        an: { kind: 'bits', rows: [{ label: `${L} bits`, fields: [{ bits: 'x'.repeat(ob), label: `opcode ${ob}`, tone: 'cat1' }, ...range(1, nr).map((i) => ({ bits: 'x'.repeat(rb), label: `R${i} ${rb}`, tone: 'cat2' })), { bits: 'x'.repeat(im), label: `imm ${im}`, tone: 'cat3' }] }] },
        st: [['Opcode', `$\\lceil \\log_2 ${n} \\rceil = ${ob}$ bits`], ['Registers', `$\\log_2 ${g} = ${rb}$ bits each, ${nr * rb} in all`], ['Immediate', `$${L} - ${ob} - ${nr * rb} = ${im}$ bits`], ['Largest value', signed ? `$2^{${im - 1}} - 1 = ${2 ** (im - 1) - 1}$` : `$2^{${im}} - 1 = ${2 ** im - 1}$`]],
        pit: [signed ? 'For a signed field one bit is the sign, so the maximum is $2^{b-1} - 1$.' : 'An unsigned field of $b$ bits goes up to $2^b - 1$, not $2^{b-1} - 1$.'],
      }
    }
    // Expanding opcode with two formats.
    const LL = r.pick([16, 16, 14])
    const G = 8
    const three = r.int(20, 2 ** (LL - 9) - 8)
    const freeCodes = 2 ** (LL - 9) - three
    const two = r.int(5, freeCodes * 8 - 8)
    const one = (freeCodes * 8 - two) * 8
    return {
      t: `A processor has ${G} registers and fixed-length ${LL}-bit instructions, using an expanding opcode. There are ${three} instructions with three register operands and ${two} instructions with two register operands. The maximum number of instructions with exactly one register operand that can be supported is ______.`,
      nat: one,
      ap: 'Count how many bit patterns each format uses. Patterns not used as three-operand opcodes are free for two-operand ones, and so on.',
      con: ['Expanding opcode', 'Encoding space'],
      st: [['Three-operand format', `Operands take $3 \\times 3 = 9$ bits, leaving ${LL - 9} opcode bits: $2^{${LL - 9}} = ${2 ** (LL - 9)}$ codes. Used: ${three}. Free: ${freeCodes}.`], ['Two-operand format', `Each free code gains 3 more opcode bits: $${freeCodes} \\times 8 = ${freeCodes * 8}$ codes. Used: ${two}. Free: ${freeCodes * 8 - two}.`], ['One-operand format', `Again multiply by 8: $${freeCodes * 8 - two} \\times 8 = ${one}$ instructions.`]],
      ver: `Bit patterns used: $${three} \\times 512 + ${two} \\times 64 + ${one} \\times 8 = ${three * 512 + two * 64 + one * 8} = 2^{${LL}}$.`,
      chk: () => (2 ** LL - three * 512 - two * 64) / 8,
    }
  },
})
F({
  id: 'coa-pipe-speedup', s, tp: 'pipeline', m: 2, tpl: 'coa.pipespeed', tags: ['pipelining', 'hazards', 'speedup'], basis: ['cse-2026-2-cs-47', 'cse-2024-2-cs-48', 'cse-2022-cs-51'],
  gen(r) {
    const f1 = r.pick([1, 2, 2.5])
    const f2 = r.pick([1.5, 2, 1, 1.2]) 
    const mix = r.pick([[40, 35, 25], [50, 30, 20], [60, 25, 15], [45, 35, 20]])
    const c = r.pick([[4, 5, 3], [5, 6, 4], [4, 6, 3]])
    const st = r.pick([[0, 1, 2], [0, 2, 2], [0, 1, 3]])
    const pr = [100, r.pick([20, 25, 40, 50]), r.pick([40, 50, 60, 100])]
    const cpi1 = sum(mix.map((m, i) => (m * c[i]) / 100))
    const stall = sum([1, 2].map((i) => (mix[i] / 100) * (pr[i] / 100) * st[i]))
    const v = cpi1 / f1 / ((1 + stall) / f2)
    return {
      t: `A non-pipelined processor runs at ${f1} GHz and takes ${c[0]}, ${c[1]} and ${c[2]} cycles for ALU, memory and branch instructions, which make up ${mix[0]}%, ${mix[1]}% and ${mix[2]}% of a program. It is replaced by a 5-stage pipelined processor running at ${f2} GHz with an ideal CPI of 1. In the pipeline, ${pr[1]}% of the memory instructions cause a stall of ${st[1]} cycle${st[1] > 1 ? 's' : ''} each, and ${pr[2] === 100 ? 'every branch instruction causes' : `${pr[2]}% of the branch instructions cause`} a stall of ${st[2]} cycles each. The speedup of the pipelined processor over the non-pipelined one for this program is ______.`,
      nat: { v, dp: 2 },
      ap: 'Compare the average time per instruction: (average CPI) × (cycle time) for both machines.',
      con: ['Pipeline speedup', 'Stall cycles', 'CPI'],
      st: [['Non-pipelined time per instruction', `CPI $= ${mix.map((m, i) => `${m / 100} \\times ${c[i]}`).join(' + ')} = ${fx(cpi1, 3)}$, cycle time $${fx(1 / f1, 4)}$ ns, so $${fx(cpi1 / f1, 4)}$ ns.`], ['Average stalls in the pipeline', `$$${mix[1] / 100} \\times ${pr[1] / 100} \\times ${st[1]} + ${mix[2] / 100} \\times ${pr[2] / 100} \\times ${st[2]} = ${fx(stall, 4)}$$`], ['Pipelined time per instruction', `$(1 + ${fx(stall, 4)}) \\times ${fx(1 / f2, 4)} = ${fx((1 + stall) / f2, 4)}$ ns`], ['Speedup', `$$\\frac{${fx(cpi1 / f1, 4)}}{${fx((1 + stall) / f2, 4)}} = ${fx(v, 3)}$$`]],
      pit: ['Comparing CPI alone is wrong here, because the two clock rates differ.'],
      chk: () => { const n = 1e4; const t1 = sum(mix.map((m, i) => (n * m) / 100 * c[i])) / f1; const t2 = (n + n * mix[1] * pr[1] * st[1] / 1e4 + n * mix[2] * pr[2] * st[2] / 1e4) / f2; return t1 / t2 },
    }
  },
})
F({
  id: 'coa-pipe-time', s, tp: 'pipeline', m: 2, tpl: 'coa.pipetime', tags: ['pipeline', 'clock-cycle', 'stage-delay'], basis: ['cse-2025-2-cs-46', 'cse-2023-cs-23', 'cse-2021-1-cs-53'],
  gen(r) {
    const ns = r.pick([4, 5, 5, 6])
    const d = range(1, ns).map(() => r.int(10, 30) * 10)
    const l = r.pick([5, 10, 20])
    const n = r.pick([100, 200, 500, 1000])
    const mx = Math.max(...d)
    const v = r.pick(['total', 'split', 'speed'])
    const cyc = mx + l
    const base = { ap: 'The clock must fit the slowest stage plus the latch. $n$ instructions need $k + n - 1$ cycles in a $k$-stage pipeline without stalls.', con: ['Pipeline clock', 'Latch delay'] }
    const intro = `An instruction pipeline has ${ns} stages with delays ${d.slice(0, -1).join(', ')} and ${d.at(-1)} picoseconds. Each pipeline register (latch) adds a delay of ${l} picoseconds.`
    if (v === 'total') return { ...base, t: `${intro} There are no stalls. The time taken to execute ${n} instructions, in nanoseconds, is ______.`, nat: { v: ((ns + n - 1) * cyc) / 1000, dp: 2, unit: 'ns' }, st: [['Clock period', `$\\max(${d.join(', ')}) + ${l} = ${cyc}$ ps`], ['Number of cycles', `$${ns} + ${n} - 1 = ${ns + n - 1}$`], ['Total time', `$${ns + n - 1} \\times ${cyc} = ${(ns + n - 1) * cyc}$ ps $= ${((ns + n - 1) * cyc) / 1000}$ ns`]], pit: ['The first instruction needs all the stages; only later ones finish one per cycle.'], chk: () => { let t = 0; for (let i = 0; i < n; i++) t = (i + ns) * cyc; return t / 1000 } }
    if (v === 'speed') return { ...base, t: `${intro} A non-pipelined version of the processor has no latches and takes the sum of the stage delays for each instruction. For a very large number of instructions and no stalls, the speedup of the pipeline is ______.`, nat: { v: sum(d) / cyc, dp: 2 }, st: [['Non-pipelined time per instruction', `$${d.join(' + ')} = ${sum(d)}$ ps`], ['Pipelined time per instruction', `One instruction completes per clock period: $${mx} + ${l} = ${cyc}$ ps`], ['Speedup', `$$\\frac{${sum(d)}}{${cyc}} = ${fx(sum(d) / cyc, 3)}$$`]], pit: ['The ideal speedup equal to the number of stages needs equal stages and no latch delay.'] }
    const i = d.indexOf(mx)
    const nd = [...d.slice(0, i), mx / 2, mx / 2, ...d.slice(i + 1)]
    const c2 = Math.max(...nd) + l
    return { ...base, t: `${intro} The slowest stage${d.filter((x) => x === mx).length > 1 ? ' that comes first' : ''} is split into two stages of equal delay. Ignoring stalls, the percentage increase in the throughput for a very large number of instructions is ______.`, nat: { v: (cyc / c2 - 1) * 100, dp: 2 }, st: [['Old clock period', `$${mx} + ${l} = ${cyc}$ ps`], ['New clock period', `The stages become ${nd.join(', ')} ps, so the period is $${Math.max(...nd)} + ${l} = ${c2}$ ps.`], ['Throughput', `Throughput is one instruction per period, so it grows by a factor $${cyc}/${c2} = ${fx(cyc / c2, 4)}$, an increase of **${fx((cyc / c2 - 1) * 100)}%**.`]], pit: ['After the split another stage may be the slowest: compare all the stages again.', 'Throughput increase is measured against the old throughput, not against the new period.'] }
  },
})
F({
  id: 'coa-pipe-cycles', s, tp: 'pipeline', m: 2, tpl: 'coa.pipecycles', tags: ['pipeline', 'data-hazard', 'forwarding'], basis: ['cse-2026-1-cs-50', 'cse-2021-1-cs-53', 'cse-2020-cs-43'],
  gen(r) {
    for (;;) {
      const fwd = r.bool()
      const ops = []
      const regs = range(1, 8)
      const n = r.int(4, 5)
      for (let i = 0; i < n; i++) {
        const prev = ops.map((o) => o.d)
        const src = () => (prev.length && r.bool(0.6) ? r.pick(prev.slice(-2)) : r.pick(regs))
        const op = r.pick(['ADD', 'SUB', 'LOAD', 'MUL'])
        ops.push({ op, d: r.pick(regs.filter((x) => !prev.includes(x))), a: op === 'LOAD' ? [src()] : [src(), src()] })
      }
      // IF ID EX MEM WB; register written in the first half of WB, read in the second half.
      const run = () => {
        const rows = []
        let idFree = 0
        const ready = {}
        ops.forEach((o, i) => {
          const IF = i ? rows[i - 1].id : 1
          const need = Math.max(0, ...o.a.map((x) => ready[x] ?? 0))
          let ex
          if (fwd) ex = Math.max(IF + 2, i ? rows[i - 1].ex + 1 : 0, need)
          else ex = Math.max(IF + 2, i ? rows[i - 1].ex + 1 : 0, need + 1)
          // ID completes in the cycle before EX.
          rows.push({ f: IF, id: ex - 1, ex, start: IF })
          ready[o.d] = fwd ? (o.op === 'LOAD' ? ex + 2 : ex + 1) : ex + 2
          idFree = ex
        })
        return rows
      }
      const rows = run()
      const total = rows.at(-1).ex + 2
      const stalls = total - (n + 4)
      if (stalls < 1 || stalls > 5) continue
      const cells = rows.map((x, i) => { const c = ['IF']; const f2 = i ? rows[i - 1].id : 1; for (let y = f2 + 1; y < x.id; y++) c.push('-'); c.push('ID', 'EX', 'MEM', 'WB'); return c })
      const txt = ops.map((o, i) => `I${i + 1}: ${o.op.padEnd(5)} R${o.d}, ${o.op === 'LOAD' ? `0(R${o.a[0]})` : `R${o.a[0]}, R${o.a[1]}`}`).join('\n')
      return {
        t: `Consider a 5-stage pipeline with stages IF, ID, EX, MEM and WB, each taking one clock cycle. ${fwd ? 'Results are forwarded to the EX stage from the output of EX for arithmetic instructions and from the output of MEM for LOAD instructions.' : 'There is no operand forwarding. Registers are read in ID and written in WB, and a value written in WB can be read by another instruction in ID in the same cycle.'} An instruction that must wait stalls in ID. The first operand of each instruction is the destination.\n\n${code(txt, 'text')}\n\nThe number of clock cycles needed to complete this sequence is ______.`,
        nat: total,
        ap: `Draw the space-time diagram. A dependent instruction ${fwd ? 'loses a cycle only when it directly follows the LOAD it needs' : 'can read its operand in ID only when the producer is in WB'}.`,
        con: ['RAW hazard', fwd ? 'Operand forwarding' : 'Stalls'],
        an: { kind: 'pipeline', rows: rows.map((x, i) => ({ label: `I${i + 1}`, start: i ? rows[i - 1].id : 1, cells: cells[i] })) },
        st: [
          ['Find the RAW dependences', (() => { const o = []; ops.forEach((q, i) => [...new Set(q.a)].forEach((x) => { const j = ops.slice(0, i).findIndex((p) => p.d === x); if (j >= 0) o.push(`- I${i + 1} needs R${x} from I${j + 1} (${ops[j].op})`) })); return o.join('\n') })()],
          ['Rule for this pipeline', fwd ? 'An arithmetic result is ready for the next EX without a stall. A LOAD result is ready only after MEM, so an instruction right after the LOAD waits one cycle.' : 'The consumer must be in ID no earlier than the cycle in which the producer is in WB: two stalls if it follows directly, one if there is one instruction in between.'],
          ['Fill the diagram', tbl(['Instruction', 'ID done in cycle', 'EX in cycle', 'WB in cycle'], rows.map((x, i) => [`I${i + 1}`, x.id, x.ex, x.ex + 2]))],
          ['Total', `The last WB is in cycle **${total}**: $${n + 4}$ cycles without hazards plus ${stalls} stall${stalls > 1 ? 's' : ''}.`],
        ],
        pit: [fwd ? 'Forwarding does not remove the load-use stall.' : 'Do not add three stalls: the write in the first half of WB is visible to a read in the same cycle.'],
        chk: () => {
          // Cycle-by-cycle simulation.
          const pos = ops.map(() => -1) // -1 not fetched, 0 IF, 1 ID, 2 EX, 3 MEM, 4 WB, 5 done
          let cy = 0
          while (pos.some((p) => p < 5)) {
            cy++
            const old = [...pos]
            for (let i = 0; i < n; i++) {
              if (old[i] === 5) continue
              const want = old[i] + 1
              if (want <= 1 && i && !(pos[i - 1] > want || pos[i - 1] === 5)) continue
              if (want === 2) {
                if (i && !(pos[i - 1] > 2)) continue
                const ok = ops[i].a.every((x) => { const j = ops.slice(0, i).map((p) => p.d).lastIndexOf(x); if (j < 0) return true; return fwd ? old[j] >= (ops[j].op === 'LOAD' ? 3 : 2) : old[j] >= 4 })
                if (!ok) continue
              }
              pos[i] = want
            }
            if (cy > 60) return -1
          }
          return cy - 1
        },
      }
    }
  },
})
F({
  id: 'coa-disk', s, tp: 'memory', m: 2, tpl: 'coa.disk', tags: ['disk-access-time', 'rotational-latency', 'transfer-rate'], basis: ['cse-2026-1-cs-49', 'cse-2024-2-cs-43', 'cse-2024-1-cs-44'],
  gen(r) {
    if (r.bool(0.3)) {
      const [sf, tr, sc, b] = [r.pick([4, 8, 16, 32]), 0, r.pick([256, 512, 1024]), r.pick([512, 1024, 4096])]
      const cyl = 2 ** r.int(11, 14)
      const cap = sf * sc * b * cyl
      return {
        t: `A hard disk of capacity ${cap / 2 ** 30} GB (1 GB = $2^{30}$ bytes) has ${sf} recording surfaces, ${sc} sectors per track and ${b} bytes per sector. The number of cylinders in the disk is ______.`,
        nat: cyl,
        ap: 'Capacity = cylinders × surfaces × sectors per track × bytes per sector. Solve for the cylinders.',
        con: ['Disk geometry'],
        st: [['Capacity of one cylinder', `$${sf} \\times ${sc} \\times ${b} = 2^{${lg(sf * sc * b)}}$ bytes`], ['Number of cylinders', `$$\\frac{2^{${lg(cap)}}}{2^{${lg(sf * sc * b)}}} = 2^{${lg(cyl)}} = ${cyl}$$`]],
        pit: ['A cylinder is one track from every surface, so the number of cylinders equals the tracks per surface.'],
      }
    }
    const rpm = r.pick([6000, 7500, 10000, 12000, 15000])
    const rot = 60000 / rpm
    const seek = r.int(3, 9)
    const sc = r.pick([200, 250, 400, 500])
    const n = r.pick([10, 20, 50, 100])
    const random = r.bool()
    const v = random ? n * (seek + rot / 2 + rot / sc) : seek + rot / 2 + n * (rot / sc)
    return {
      t: `A disk rotates at ${rpm} rpm, has ${sc} sectors per track and an average seek time of ${seek} ms. The average rotational latency is half a rotation. The time, in ms, needed to read ${n} sectors that are ${random ? 'placed at random positions on the disk' : 'stored one after another on the same track'} is ______. Ignore all other delays.`,
      nat: { v, dp: 2, unit: 'ms' },
      ap: random ? 'Each random sector pays for its own seek, rotational latency and transfer.' : 'Sectors that lie one after another need one seek and one rotational latency; then they stream past the head.',
      con: ['Seek time', 'Rotational latency', 'Transfer time'],
      st: [['One rotation', `$60000 / ${rpm} = ${fx(rot, 3)}$ ms, so the average latency is ${fx(rot / 2, 3)} ms.`], ['Transfer of one sector', `$${fx(rot, 3)} / ${sc} = ${fx(rot / sc, 5)}$ ms`], ['Total', random ? `$$${n} \\times (${seek} + ${fx(rot / 2, 3)} + ${fx(rot / sc, 5)}) = ${fx(v, 3)} \\text{ ms}$$` : `$$${seek} + ${fx(rot / 2, 3)} + ${n} \\times ${fx(rot / sc, 5)} = ${fx(v, 3)} \\text{ ms}$$`]],
      pit: [random ? 'Charging the seek only once is the sequential case.' : 'Charging a seek and latency for every sector is the random case.'],
    }
  },
})
F({
  id: 'coa-dma', s, tp: 'io', m: 1, tpl: 'coa.dma', tags: ['dma', 'cycle-stealing'], basis: ['cse-2024-2-cs-1', 'cse-2021-2-cs-20', 'cse-2016-1-cs-31'],
  gen(r) {
    if (r.bool()) {
      const f = r.pick([1, 2, 4, 5, 10])
      const p = r.pick([0.5, 1, 2, 2.5, 5])
      const b = r.pick([1, 2, 4])
      const rate = f * 1e6 * (p / 100) * b * 8
      return {
        t: `A computer has a ${f} MHz processor. Its DMA controller transfers ${b === 1 ? 'one byte' : `${b} bytes`} in one cycle, from an I/O device to memory, by cycle stealing. If the DMA controller uses ${p}% of the processor cycles, the data transfer rate of the device, in kilobits per second (1 kilobit = 1000 bits), is ______.`,
        nat: rate / 1000,
        ap: 'Stolen cycles per second times the bits moved per stolen cycle.',
        con: ['DMA', 'Cycle stealing'],
        st: [['Stolen cycles per second', `$${f} \\times 10^6 \\times ${p / 100} = ${f * 1e6 * (p / 100)}$`], ['Data moved', `Each stolen cycle moves ${b * 8} bits: $${f * 1e6 * (p / 100)} \\times ${b * 8} = ${rate}$ bits per second $= ${rate / 1000}$ kbps`]],
        pit: ['The answer is in kilobits, so convert bytes to bits.'],
      }
    }
    const cnt = r.pick([8, 12, 16])
    const file = r.int(100, 900) * (cnt === 8 ? 1 : 4)
    const per = 2 ** cnt
    const v = Math.ceil((file * 1024) / per)
    return {
      t: `The data count register of a DMA controller is ${cnt} bits wide and counts bytes; the controller can transfer at most $2^{${cnt}}$ bytes each time it gets control of the system bus. The minimum number of times it must get control of the bus to transfer a file of ${file} KB (1 KB = 1024 bytes) is ______.`,
      nat: v,
      ap: 'Divide the file size by the largest transfer per bus grant and round up.',
      con: ['DMA', 'Count register'],
      st: [['Bytes per grant', `$2^{${cnt}} = ${per}$ bytes`], ['Number of grants', `$$\\left\\lceil \\frac{${file} \\times 1024}{${per}} \\right\\rceil = ${v}$$`]],
      chk: () => { let x = file * 1024; let c = 0; while (x > 0) { x -= per; c++ } return c },
    }
  },
})
F({
  id: 'coa-cachesim', s, tp: 'cache', m: 2, tpl: 'coa.cachesim', tags: ['cache', 'lru', 'hit-ratio'], basis: ['cse-2026-2-cs-42', 'cse-2022-cs-44', 'cse-2017-1-cs-51'],
  gen(r) {
    for (;;) {
      const cfg = r.pick([[4, 2], [2, 2], [8, 1], [2, 4], [4, 1]])
      const [sets, ways] = cfg
      const base = r.sample(range(0, 40), 6)
      const refs = range(1, r.int(11, 14)).map(() => (r.bool(0.7) ? r.pick(base) : r.int(0, 40)))
      const sim = () => {
        const S = range(1, sets).map(() => [])
        let h = 0
        const log = refs.map((b) => { const q = S[b % sets]; const i = q.indexOf(b); if (i >= 0) { q.splice(i, 1); q.push(b); h++; return [b, b % sets, 'hit', ''] } let ev = ''; if (q.length === ways) ev = q.shift(); q.push(b); return [b, b % sets, 'miss', ev] })
        return { h, log, S }
      }
      const { h, log, S } = sim()
      if (h < 3 || h > refs.length - 5) continue
      const conf = log.filter((x) => x[3] !== '').length
      if (!conf) continue
      return {
        t: `A ${ways === 1 ? 'direct-mapped' : `${ways}-way set-associative`} cache has ${sets * ways} blocks${ways > 1 ? ' and uses the LRU replacement policy' : ''}. It is initially empty. Main memory blocks are accessed in the following order:\n\n${refs.join(', ')}\n\nThe number of cache ${'misses'} is ______.`,
        nat: refs.length - h,
        ap: `Block $b$ goes to ${ways === 1 ? 'line' : 'set'} $b \\bmod ${sets}$. Follow the accesses ${ways === 1 ? 'line' : 'set'} by ${ways === 1 ? 'line' : 'set'}.`,
        con: ['Cache mapping', ways > 1 ? 'LRU replacement' : 'Conflict miss'],
        an: { kind: 'cache', sets: range(0, sets - 1).map((i) => ({ label: `${ways === 1 ? 'line' : 'set'} ${i}`, lines: range(0, ways - 1).map((j) => (S[i][j] === undefined ? null : { tag: String(S[i][j]) })) })), title: 'Final contents (oldest first)' },
        st: [['Number of sets', `$${sets * ways} / ${ways} = ${sets}$ ${ways === 1 ? 'lines' : 'sets'}, so the index is $b \\bmod ${sets}$.`], ['Trace the accesses', tbl(['Block', ways === 1 ? 'Line' : 'Set', 'Result', 'Evicted'], log.map((x) => [x[0], x[1], x[2], x[3] === '' ? '–' : x[3]]))], ['Count', `${h} hits and **${refs.length - h}** misses out of ${refs.length} accesses.`]],
        ver: `Different blocks accessed: ${new Set(refs).size}, so at least ${new Set(refs).size} misses are compulsory; the other ${refs.length - h - new Set(refs).size} are blocks that were evicted and needed again.`,
        chk: () => { const last = new Map(); let m = 0; refs.forEach((b, i) => { const p = refs.lastIndexOf(b, i - 1); const between = i && p >= 0 ? new Set(refs.slice(p + 1, i).filter((x) => x % sets === b % sets)).size : Infinity; if (between >= ways) m++; last.set(b, i) }); return m },
      }
    }
  },
})
F({
  id: 'coa-array-miss', s, tp: 'cache', m: 2, tpl: 'coa.cachesim', w: 0.8, tags: ['cache', 'array-access', 'miss-rate'], basis: ['cse-2022-cs-44', 'cse-2017-1-cs-25', 'cse-2026-2-cs-42'],
  gen(r) {
    const el = r.pick([4, 8])
    const b = r.pick([32, 64])
    const per = b / el
    const n = r.pick([64, 128, 256])
    const c = 2 ** r.int(10, 12)
    const row = r.bool()
    const passes = r.pick([1, 2])
    const size = n * n * el
    if (size <= c * 2) return this.gen(r)
    const miss = row ? (n * n) / per * passes : (() => {
      const lines = c / b
      let m = 0
      const L = Array(lines).fill(-1)
      for (let p = 0; p < passes; p++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const bl = ((i * n + j) * el) / b | 0; if (L[bl % lines] !== bl) { m++; L[bl % lines] = bl } }
      return m
    })()
    if (!row && miss !== n * n * passes) return this.gen(r)
    return {
      t: `A ${mb(c)} direct-mapped data cache has a block size of ${b} bytes and is initially empty. The following C code runs on this system. Each element of the array takes ${el} bytes, the array is stored in row-major order and starts at a block boundary, and only the accesses to the array use the cache.\n\n${code(`${el === 8 ? 'double' : 'int'} A[${n}][${n}];\n${passes > 1 ? `for (k = 0; k < ${passes}; k++)\n  ` : ''}for (${row ? 'i' : 'j'} = 0; ${row ? 'i' : 'j'} < ${n}; ${row ? 'i' : 'j'}++)\n${passes > 1 ? '  ' : ''}  for (${row ? 'j' : 'i'} = 0; ${row ? 'j' : 'i'} < ${n}; ${row ? 'j' : 'i'}++)\n${passes > 1 ? '  ' : ''}    sum += A[i][j];`)}\n\nThe number of data cache misses is ______.`,
      nat: miss,
      ap: row ? 'Row-wise access of a row-major array walks through consecutive addresses, so there is one miss per block.' : 'Column-wise access of a row-major array jumps a whole row each time. Check whether a block survives until its next element is needed.',
      con: ['Spatial locality', 'Row-major order'],
      st: [
        ['Elements per block', `$${b} / ${el} = ${per}$ elements`],
        ['Size of the array', `$${n} \\times ${n} \\times ${el} = ${mb(size)}$, which is larger than the ${mb(c)} cache.`],
        row ? ['Misses in one pass', `The first element of each block misses and the next ${per - 1} hit: $${n * n} / ${per} = ${(n * n) / per}$ misses.`] : ['Misses in one pass', `Consecutive accesses are $${n} \\times ${el} = ${n * el}$ bytes apart. One column touches ${n} different blocks that compete for only ${Math.min(c / b, c / Math.min(c, n * el))} cache line${c / Math.min(c, n * el) > 1 ? 's' : ''}, so each block is replaced before its next element is used. All $${n} \\times ${n} = ${n * n}$ accesses miss.`],
        ...(passes > 1 ? [['Second pass', `The array does not fit in the cache, so the blocks at its start are gone when the second pass begins and it misses as often as the first: $2 \\times ${miss / 2} = ${miss}$.`]] : []),
      ],
      pit: ['The capacity matters only through reuse: check whether a block is still present when it is needed again.'],
      chk: () => { const lines = c / b; const L = Array(lines).fill(-1); let m = 0; for (let p = 0; p < passes; p++) for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { const [i, j] = row ? [x, y] : [y, x]; const bl = Math.floor(((i * n + j) * el) / b); if (L[bl % lines] !== bl) { m++; L[bl % lines] = bl } } return m },
    }
  },
})
F({
  id: 'coa-memchip', s, tp: 'memory', m: 2, tpl: 'coa.memchip', w: 1.4, tags: ['memory-interfacing', 'decoder', 'memory-chips'], basis: ['cse-2023-cs-32', 'cse-2009-cs-9', 'cse-2010-cs-7'],
  gen(r) {
    if (r.bool()) {
      const cw = r.int(10, 14)
      const cb = r.pick([1, 4, 8])
      const bank = r.int(1, 3)
      const W = r.pick([16, 32].filter((x) => x > cb))
      const chips = (W / cb) * 2 ** bank
      const askD = r.bool()
      return {
        t: `A memory of ${2 ** (cw + bank - 10)}K × ${W} bits is to be built from ${2 ** (cw - 10)}K × ${cb}-bit RAM chips (1K = 1024). ${askD ? `The higher-order address lines select a row of chips through a decoder. If the decoder has $x$ inputs and the total number of chips is $y$, the value of $x + y$ is ______.` : 'The number of chips required is ______.'}`,
        nat: askD ? bank + chips : chips,
        ap: 'Put enough chips side by side to get the word width, then enough such rows to get the number of words. The rows are selected by a decoder.',
        con: ['Memory expansion', 'Address decoding'],
        st: [['Chips per row (word width)', `$${W} / ${cb} = ${W / cb}$`], ['Rows (number of words)', `$${2 ** (cw + bank - 10)}\\text{K} / ${2 ** (cw - 10)}\\text{K} = ${2 ** bank}$`], ['Total chips', `$${W / cb} \\times ${2 ** bank} = ${chips}$`], ...(askD ? [['Decoder', `${2 ** bank} rows need a ${bank}-to-${2 ** bank} decoder, so $x = ${bank}$ and $x + y = ${bank + chips}$.`]] : [])],
        ver: `Total bits: $${chips} \\times ${2 ** cw} \\times ${cb} = ${chips * 2 ** cw * cb} = ${2 ** (cw + bank)} \\times ${W}$.`,
      }
    }
    // Address range of a chip in a decoded space.
    const cb = r.int(10, 13)
    const sel = r.int(1, 2 ** (16 - cb) - 2)
    const lo = sel * 2 ** cb
    const hi = lo + 2 ** cb - 1
    const o = `${k(hex(lo, 4))} to ${k(hex(hi, 4))}`
    const n = 16 - cb
    const w = [[`${k(hex(lo, 4))} to ${k(hex(lo + 2 ** (cb - 1) - 1, 4))}`, `This range has only $2^{${cb - 1}}$ addresses, half the chip.`], [`${k(hex(lo + 2 ** cb, 4))} to ${k(hex(hi + 2 ** cb, 4))}`, 'This is the next block: the select bits are one too large.'], [`${k(hex(lo - 2 ** cb, 4))} to ${k(hex(hi - 2 ** cb, 4))}`, 'This is the previous block: the select bits are one too small.']]
    return {
      t: `A processor has a 16-bit address bus $A_{15}\\ldots A_0$ and byte-addressable memory. A ${2 ** (cb - 10)} KB RAM chip is connected so that address lines $A_{${cb - 1}}\\ldots A_0$ go to the chip, and the chip is selected only when $A_{15}\\ldots A_{${cb}}$ = ${k(bin(sel, n))}. Which one of the following is the range of addresses of this chip?`,
      mcq: { c: [o, `The upper ${n} bits are fixed at ${bin(sel, n)} and the lower ${cb} bits run from all 0s to all 1s.`], w },
      ap: 'Fix the select bits, set the remaining bits to all 0s for the first address and all 1s for the last.',
      con: ['Address decoding', 'Chip select'],
      an: { kind: 'bits', rows: [{ label: 'first', fields: [{ bits: bin(sel, n), label: 'select', tone: 'accent' }, { bits: '0'.repeat(cb), label: 'to chip' }], value: hex(lo, 4) }, { label: 'last', fields: [{ bits: bin(sel, n), label: 'select', tone: 'accent' }, { bits: '1'.repeat(cb), label: 'to chip' }], value: hex(hi, 4) }] },
      st: [['First address', `${k(`${bin(sel, n)} ${'0'.repeat(cb)}`)} = ${k(hex(lo, 4))}`], ['Last address', `${k(`${bin(sel, n)} ${'1'.repeat(cb)}`)} = ${k(hex(hi, 4))}`], ['Check the size', `$2^{${cb}} = ${2 ** cb}$ addresses, which is ${2 ** (cb - 10)} KB.`]],
    }
  },
})
F({
  id: 'coa-intr', s, tp: 'io', m: 1, tpl: 'coa.intr', tags: ['interrupts', 'polling', 'io-transfer-modes'], basis: ['cse-2023-cs-24', 'cse-2025-1-cs-1', 'cse-2026-2-cs-8'],
  gen(r) {
    const rate = r.pick([1, 2, 4, 5, 10])
    const poll = r.pick([5, 10, 20])
    const tp = r.pick([50, 100, 200])
    const ti = r.pick([2, 4, 5]) * tp
    const a = (1000 / poll) * tp
    const b = rate * (tp * 0 + ti)
    return {
      t: `A keyboard is used at a rate of ${rate} keystroke${rate > 1 ? 's' : ''} per second. The system can either poll the keyboard every ${poll} ms, taking ${tp} µs for each poll whether or not a key was pressed, or use interrupts, taking ${ti} µs for each keystroke. The ratio of the CPU time spent per second with polling to that with interrupts is ______.`,
      nat: { v: a / b, dp: 2 },
      ap: 'Compute the CPU time each method uses in one second.',
      con: ['Polling', 'Interrupt-driven I/O'],
      st: [['Polling', `$1000 / ${poll} = ${1000 / poll}$ polls per second, each ${tp} µs: $${a}$ µs`], ['Interrupts', `${rate} interrupt${rate > 1 ? 's' : ''} per second, each ${ti} µs: $${b}$ µs`], ['Ratio', `$$\\frac{${a}}{${b}} = ${fx(a / b, 3)}$$`]],
      pit: ['The cost of polling does not depend on how often keys are pressed.'],
    }
  },
})
F({
  id: 'coa-asm', s, tp: 'isa', m: 2, tpl: 'coa.asmtrace', tags: ['assembly', 'addressing-modes', 'trace'], basis: ['cse-2021-1-cs-55', 'cse-2023-cs-31', 'cse-2020-cs-44'],
  gen(r) {
    const n = r.int(5, 9)
    const base = r.pick([1000, 2000, 3000])
    const M = range(1, n).map(() => r.int(1, 20))
    const step = r.pick([1, 2])
    const op = r.pick(['ADD', 'ADD', 'SUB'])
    const init = op === 'SUB' ? 200 : 0
    let acc = init
    let cnt = 0
    for (let i = 0; i < n; i += step) { acc += op === 'ADD' ? M[i] : -M[i]; cnt++ }
    const ask = r.pick(['val', 'mem', 'cyc'])
    const ins = [`      MOV R1, #${base}`, `      MOV R2, #${cnt}`, `      MOV R3, #${init}`, 'LOOP: MOV R4, (R1)', `      ${op} R3, R4`, `      ADD R1, #${step}`, '      DEC R2', '      BNZ LOOP', `      MOV (${base + 100}), R3`, '      HALT']
    const vals = { val: acc, mem: cnt + 1, cyc: 3 + 5 * cnt + 2 }
    return {
      t: `Memory is word-addressable, and the ${n} words starting at address ${base} contain ${M.join(', ')} in that order. The following program is executed. ${k('(R)')} is register-indirect, ${k('#')} is immediate, ${k('(1000)')}-style is direct addressing, the first operand is the destination, and ${k('BNZ')} branches when the last result is not zero.\n\n${code(ins.join('\n'), 'text')}\n\n${{ val: `The value stored at address ${base + 100} when the program halts is ______.`, mem: 'The number of data memory references (excluding instruction fetches) made by the program is ______.', cyc: 'The total number of instructions executed, including HALT, is ______.' }[ask]}`,
      nat: vals[ask],
      ap: 'Work out how many times the loop runs and what one pass does; then handle the instructions outside the loop.',
      con: ['Register-indirect addressing', 'Loop count'],
      st: [
        ['Loop count', `R2 starts at ${cnt} and is decremented once per pass, so the loop runs ${cnt} times.`],
        ['One pass', `It reads the word at the address in R1, ${op === 'ADD' ? 'adds it to' : 'subtracts it from'} R3, and moves R1 forward by ${step}.`],
        { val: ['Value of R3', `$$${init ? `${init} - ` : ''}${op === 'SUB' ? `(${M.filter((_, i) => i % step === 0).join(' + ')})` : M.filter((_, i) => i % step === 0).join(' + ')} = ${acc}$$`], mem: ['Count the references', `One read per pass gives ${cnt}, and the final store gives one more: **${cnt + 1}**.`], cyc: ['Count the instructions', `$3$ before the loop, $5 \\times ${cnt} = ${5 * cnt}$ inside it, and $2$ after it: **${vals.cyc}**.`] }[ask],
      ],
      chk: () => { let [r1, r2, r3, i, m] = [base, cnt, init, 3, 0]; do { const x = M[r1 - base]; m++; r3 = op === 'ADD' ? r3 + x : r3 - x; r1 += step; r2--; i += 5 } while (r2); return { val: r3, mem: m + 1, cyc: i + 2 }[ask] },
    }
  },
})
F({
  id: 'coa-endian', s, tp: 'isa', m: 1, tpl: 'coa.asmtrace', w: 0.6, tags: ['endianness', 'byte-order'], basis: ['cse-2021-2-cs-44'],
  gen(r) {
    const b = range(1, 4).map(() => r.int(16, 250))
    const A = r.pick([1000, 2000, 4096])
    const off = r.int(0, 3)
    const big = r.bool()
    const h = (x) => x.toString(16).toUpperCase().padStart(2, '0')
    const val = b.map(h).join('')
    const at = big ? b : [...b].reverse()
    return {
      t: `The 32-bit value ${k('0x' + val)} is stored at memory address ${A} of a byte-addressable, ${big ? 'big' : 'little'}-endian machine. The unsigned decimal value of the byte at address ${A + off} is ______.`,
      nat: at[off],
      ap: `${big ? 'Big' : 'Little'}-endian order stores the ${big ? 'most' : 'least'} significant byte at the lowest address.`,
      con: ['Endianness'],
      an: { kind: 'array', cells: at.map((x, i) => ({ v: h(x), sub: String(A + i), ...(i === off ? { tone: 'accent' } : {}) })), showIndex: false },
      st: [['Lay out the bytes', tbl(range(0, 3).map((i) => String(A + i)), [at.map((x) => k(h(x)))])], ['Convert the byte', `${k('0x' + h(at[off]))} $= ${at[off] >> 4} \\times 16 + ${at[off] & 15} = ${at[off]}$`]],
      pit: ['Endianness reorders bytes, never the hexadecimal digits inside a byte.'],
      chk: () => { const v = new DataView(new ArrayBuffer(4)); v.setUint32(0, parseInt(val, 16), !big); return v.getUint8(off) },
    }
  },
})
F({
  id: 'coa-micro', s, tp: 'datapath', m: 2, tpl: 'coa.datapath', w: 2.2, tags: ['control-unit', 'microprogrammed', 'hardwired'], basis: ['cse-2004-cs-67', 'cse-2008-cs-37', 'cse-2025-1-cs-17'],
  gen(r) {
    const g = r.sample([3, 5, 6, 7, 9, 12, 14, 20, 25], r.int(3, 5))
    const next = r.int(6, 10)
    const cond = r.pick([4, 8])
    const H = sum(g)
    const V = sum(g.map((x) => Math.ceil(Math.log2(x + 1))))
    const ask = r.pick(['save', 'rom'])
    const W = V + next + lg(cond)
    const rows = g.map((x, i) => [`Group ${i + 1}`, x, Math.ceil(Math.log2(x + 1))])
    return {
      t: ask === 'save'
        ? `The ${H} control signals of a processor are divided into ${g.length} groups of ${g.join(', ')} signals. At most one signal of a group is active in any microinstruction, and it is possible that none is. Horizontal microprogramming uses one bit per signal, while vertical microprogramming encodes each group separately. The number of control bits saved per microinstruction by vertical over horizontal microprogramming is ______.`
        : `A microprogrammed control unit has ${g.length} groups of ${g.join(', ')} control signals. At most one signal of a group is active in a microinstruction, possibly none, and each group is encoded separately. Each microinstruction also has a field to select one of ${cond} branch conditions and a next-address field. The control memory holds ${2 ** next} microinstructions. The size of the control memory, in bits, is ______.`,
      nat: ask === 'save' ? H - V : W * 2 ** next,
      ap: `A group of $g$ mutually exclusive signals needs $\\lceil \\log_2(g + 1) \\rceil$ bits: the extra code means "no signal".`,
      con: ['Microprogrammed control', 'Horizontal and vertical encoding'],
      st: [['Bits per group', tbl(['Group', 'Signals', 'Encoded bits'], rows)], ask === 'save' ? ['Totals', `Horizontal: ${H} bits. Vertical: $${rows.map((x) => x[2]).join(' + ')} = ${V}$ bits.`] : ['Width of a microinstruction', `Control ${V}, condition select $\\log_2 ${cond} = ${lg(cond)}$, next address $\\log_2 ${2 ** next} = ${next}$: ${W} bits.`], ask === 'save' ? ['Saving', `$${H} - ${V} = ${H - V}$ bits.`] : ['Control memory', `$$${2 ** next} \\times ${W} = ${W * 2 ** next} \\text{ bits}$$`]],
      pit: ['Leaving out the "none active" code gives $\\lceil \\log_2 g \\rceil$, which is too small when $g$ is a power of two.'],
    }
  },
})
F({
  id: 'coa-hardwired', s, tp: 'datapath', m: 2, tpl: 'coa.datapath', w: 1.6, tags: ['control-unit', 'hardwired', 'control-signals'], basis: ['cse-2005-cs-79', 'cse-2025-1-cs-17'],
  gen(r) {
    const I = ['I1', 'I2', 'I3', 'I4']
    const sig = ['Ain', 'Bout', 'Cin', 'Dout', 'Ein', 'Fout']
    const steps = range(1, 4)
    const T_ = steps.map((t) => I.map(() => r.sample(sig, r.int(1, 2))))
    const S = sig.map((x) => [x, steps.flatMap((t) => I.map((i, j) => (T_[t - 1][j].includes(x) ? [t, i] : null)).filter(Boolean))]).filter((x) => x[1].length >= 2 && x[1].length <= 5)
    const pickS = S.length ? r.pick(S) : null
    if (!pickS) return this.gen(r)
    const expr = (ps) => { const by = {}; for (const [t, i] of ps) (by[t] ??= []).push(i); return Object.entries(by).map(([t, is]) => (is.length === 4 ? `T_${t}` : is.length === 1 ? `${is[0].replace('I', 'I_')}\\,T_${t}` : `(${is.map((x) => x.replace('I', 'I_')).join(' + ')})\\,T_${t}`)).join(' + ') }
    const [x, ps] = pickS
    const c = expr(ps)
    const w = []
    const allp = steps.flatMap((t) => I.map((i) => [t, i]))
    for (const p of r.shuffle(allp)) { const on = ps.some((q) => q[0] === p[0] && q[1] === p[1]); const alt = on ? ps.filter((q) => !(q[0] === p[0] && q[1] === p[1])) : [...ps, p].sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])); if (alt.length) w.push([`$${expr(alt)}$`, on ? `It misses step $T_${p[0]}$ of ${p[1]}, where the table needs ${x}.` : `It also activates ${x} in step $T_${p[0]}$ of ${p[1]}, where the table does not have it.`]) }
    return {
      t: `The table shows the control signals that are active in time steps $T_1$ to $T_4$ for the four instructions I1 to I4 of a processor with a hardwired control unit.\n\n${tbl(['', ...I], steps.map((t) => [`$T_${t}$`, ...T_[t - 1].map((y) => y.join(', '))]))}\n\nWhich one of the following expressions gives the logic for generating the signal ${x}?`,
      mcq: { c: [`$${c}$`, `It is active in exactly the ${ps.length} table entries that contain ${x}.`], w },
      ap: 'A hardwired control signal is the OR of (instruction AND time step) over every table entry where it appears. If all instructions need it in a step, the instruction term drops out.',
      con: ['Hardwired control', 'Control signal equations'],
      st: [['Find the signal in the table', `${x} appears in: ${ps.map(([t, i]) => `(${i}, $T_${t}$)`).join(', ')}.`], ['One product per entry', `Each entry gives a term $I_j T_i$. Entries in the same time step are grouped.`], ['OR the terms', `$$${x} = ${c}$$`]],
    }
  },
})
F({
  id: 'coa-interleave', s, tp: 'memory', m: 2, tpl: 'coa.membw', tags: ['memory-interleaving', 'bandwidth'], basis: ['cse-2019-cs-2', 'cse-2013-cs-43'],
  gen(r) {
    const b = r.pick([32, 64])
    const wd = r.pick([4, 8])
    const n = b / wd
    const [a, l, t] = [1, r.pick([6, 8, 10, 12]), 1]
    const banks = r.pick([2, 4, 8].filter((x) => x <= n && x < l + 1))
    const groups = n / banks
    const v1 = n * (a + l + t)
    // Banks work in parallel: one address cycle for all, words leave one per cycle, next group after.
    const v2 = groups * (a + l + banks * t)
    const f = r.pick([100, 200, 500])
    const ask = r.pick(['cyc', 'bw', 'sp'])
    return {
      t: `On a cache miss, a block of ${b} bytes is brought from main memory over a ${wd}-byte wide bus. Sending an address takes 1 cycle, a memory bank takes ${l} cycles to read a ${wd}-byte word, and sending one word over the bus takes 1 cycle. The memory has ${banks} interleaved banks: one address cycle starts a read in all the banks at the same time, and the next group of reads starts only after all the words of the present group have been sent. ${{ cyc: 'The number of cycles needed to bring the block is ______.', bw: `If the bus clock runs at ${f} MHz, the maximum bandwidth for block transfers, in MB per second (1 MB = $10^6$ bytes), is ______.`, sp: 'The speedup of a block transfer over a memory with a single bank, which reads and sends one word at a time, is ______.' }[ask]}`,
      nat: ask === 'cyc' ? v2 : ask === 'bw' ? { v: (b * f) / v2, dp: 2 } : { v: v1 / v2, dp: 2 },
      ap: 'Interleaved banks overlap their access time. Only the bus transfers stay one after another.',
      con: ['Memory interleaving', 'Miss penalty'],
      st: [['Words and groups', `$${b} / ${wd} = ${n}$ words, read in $${n} / ${banks} = ${groups}$ group${groups > 1 ? 's' : ''} of ${banks}.`], ['Cycles per group', `$1 + ${l} + ${banks} \\times 1 = ${1 + l + banks}$`], ['Cycles per block', `$${groups} \\times ${1 + l + banks} = ${v2}$`], ...(ask === 'bw' ? [['Bandwidth', `$$\\frac{${b} \\text{ bytes}}{${v2} \\text{ cycles}} \\times ${f} \\times 10^6 = ${fx((b * f) / v2)} \\text{ MB/s}$$`]] : ask === 'sp' ? [['Single bank', `$${n} \\times (1 + ${l} + 1) = ${v1}$ cycles, so the speedup is $${v1} / ${v2} = ${fx(v1 / v2, 3)}$.`]] : [])],
    }
  },
})
F({
  id: 'coa-hazard-id', s, tp: 'pipeline', m: 1, tpl: 'coa.hazard', tags: ['data-hazards', 'raw-war-waw', 'dependence'], basis: ['cse-2024-2-cs-21', 'cse-2026-1-cs-6', 'cse-2024-1-cs-20'],
  gen(r) {
    for (;;) {
      const I = range(1, 4).map((i) => ({ i, d: r.int(1, 5), a: [r.int(1, 5), r.int(1, 5)] }))
      if (I.some((x) => x.a[0] === x.a[1])) continue
      const dep = []
      for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) {
        const mid = I.slice(x + 1, y)
        if (I[y].a.includes(I[x].d) && !mid.some((m) => m.d === I[x].d)) dep.push(['RAW', x + 1, y + 1, I[x].d])
        if (I[x].a.includes(I[y].d) && !mid.some((m) => m.d === I[y].d)) dep.push(['WAR', x + 1, y + 1, I[y].d])
        if (I[x].d === I[y].d && !mid.some((m) => m.d === I[x].d)) dep.push(['WAW', x + 1, y + 1, I[x].d])
      }
      const all = ['RAW', 'WAR', 'WAW'].flatMap((t) => [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]].map(([x, y]) => [t, x, y]))
      const is = (d) => dep.find((e) => e[0] === d[0] && e[1] === d[1] && e[2] === d[2])
      // Skip pairs that depend on whether an intervening write is considered.
      const loose = (d) => { const X = I[d[1] - 1]; const Y = I[d[2] - 1]; return { RAW: Y.a.includes(X.d), WAR: X.a.includes(Y.d), WAW: X.d === Y.d }[d[0]] }
      const good = all.filter(is)
      const bad = all.filter((d) => !loose(d))
      if (good.length < 2 || bad.length < 3) continue
      const nT = r.int(1, Math.min(3, good.length))
      const N = { RAW: 'read-after-write', WAR: 'write-after-read', WAW: 'write-after-write' }
      const opts = [...r.sample(good, nT), ...r.sample(bad, 4 - nT)]
      return {
        t: `Consider the following instruction sequence, where the first register is the destination and the other two are sources.\n\n${code(I.map((x) => `I${x.i}: ${r.pick(['ADD', 'SUB', 'MUL', 'AND'])} R${x.d}, R${x.a[0]}, R${x.a[1]}`).join('\n'), 'text')}\n\nWhich of the following dependences exist(s) in this sequence?`,
        msq: opts.map((d) => { const e = is(d); const X = I[d[1] - 1]; const Y = I[d[2] - 1]; return [`${N[d[0]][0].toUpperCase() + N[d[0]].slice(1)} (${d[0]}) from I${d[1]} to I${d[2]}`, !!e, e ? { RAW: `I${d[1]} writes R${e[3]} and I${d[2]} reads it.`, WAR: `I${d[1]} reads R${e[3]} and I${d[2]} writes it later.`, WAW: `Both write R${e[3]}.` }[d[0]] : { RAW: `I${d[1]} writes R${X.d}, but I${d[2]} reads only R${Y.a[0]} and R${Y.a[1]}.`, WAR: `I${d[2]} writes R${Y.d}, but I${d[1]} reads only R${X.a[0]} and R${X.a[1]}.`, WAW: `They write different registers, R${X.d} and R${Y.d}.` }[d[0]]] }),
        ap: 'For each pair, compare the destination of one instruction with the sources and destination of the other, keeping program order.',
        con: ['RAW, WAR, WAW', 'Data dependence'],
        st: [['List reads and writes', tbl(['Instruction', 'Writes', 'Reads'], I.map((x) => [`I${x.i}`, `R${x.d}`, `R${x.a[0]}, R${x.a[1]}`]))], ['Find the dependences', dep.map((d) => `- ${d[0]} on R${d[3]}: I${d[1]} → I${d[2]}`).join('\n')], ['Match the options', `${nT} of the listed dependences ${nT > 1 ? 'are' : 'is'} present.`]],
        sc: 'In a simple in-order 5-stage pipeline only RAW dependences can become data hazards; WAR and WAW matter with out-of-order completion.',
      }
    }
  },
})
F({
  id: 'coa-clockrate', s, tp: 'perf', m: 2, tpl: 'coa.perf', w: 0.8, tags: ['cpi', 'clock-cycle', 'performance'], basis: ['cse-2025-2-cs-51', 'cse-2014-1-cs-55'],
  gen(r) {
    const cpi = [1, r.int(2, 3), r.int(4, 6)]
    const cA = r.pick([[4, 2, 1], [5, 1, 1], [6, 3, 1], [2, 1, 2]])
    const cB = r.pick([[3, 3, 2], [8, 1, 1], [2, 4, 1], [7, 2, 2]])
    const cyc = (c) => sum(c.map((x, i) => x * cpi[i]))
    const [a, b] = [cyc(cA), cyc(cB)]
    const f = r.pick([1, 2, 2.5, 4])
    const v = b / a
    return {
      t: `A processor running at ${f} GHz has three classes of instructions, A, B and C, with CPI values ${cpi.join(', ')} respectively. Two compilers produce the following code for the same program (instruction counts in millions).\n\n${tbl(['', 'A', 'B', 'C'], [['Compiler 1', ...cA], ['Compiler 2', ...cB]])}\n\nThe ratio of the execution time of the code from Compiler 2 to that from Compiler 1 is ______.`,
      nat: { v, dp: 2 },
      ap: 'On the same processor the clock rate cancels, so compare the total clock cycles.',
      con: ['CPI', 'CPU time equation'],
      st: [['Cycles for Compiler 1', `$${cA.map((x, i) => `${x} \\times ${cpi[i]}`).join(' + ')} = ${a}$ million`], ['Cycles for Compiler 2', `$${cB.map((x, i) => `${x} \\times ${cpi[i]}`).join(' + ')} = ${b}$ million`], ['Ratio', `$$\\frac{${b}}{${a}} = ${fx(v, 3)}$$`]],
      pit: [`Comparing instruction counts (${sum(cB)} against ${sum(cA)} million) or MIPS ratings gives a wrong picture, since the instruction mix differs.`],
      ver: `Execution times: $${fx(a / f, 3)}$ ms and $${fx(b / f, 3)}$ ms.`,
    }
  },
})

pool({
  id: 'coa-pool-cache', s, tp: 'cache', m: 2, tpl: 'coa.cachepol', tags: ['cache', 'write-back', 'write-through', 'associativity'], basis: ['cse-2024-1-cs-43', 'cse-2022-cs-14'],
  idea: 'Reason from what each write policy sends to memory, and from which kind of miss (compulsory, capacity, conflict) a change affects.',
  items: [
    ['In a write-back cache, a read miss can cause a write to main memory.', true, 'The block being replaced may be dirty and must be written back first.'],
    ['In a write-through cache, evicting a block never needs a write to main memory.', true, 'Memory was already updated at the time of each write.'],
    ['Every write hit in a write-back cache updates main memory at once.', false, 'It only sets the dirty bit. Memory is updated when the block is evicted.'],
    ['A write-through cache does not need dirty bits.', true, 'Cache and memory always agree, so no block is ever dirty.'],
    ['Increasing the block size at a fixed capacity always lowers the miss rate.', false, 'Beyond some size there are too few blocks, and conflict and capacity misses rise.'],
    ['A fully associative cache has no conflict misses.', true, 'A block can go anywhere, so only compulsory and capacity misses remain.'],
    ['Increasing associativity at a fixed capacity and block size reduces the number of index bits.', true, 'There are fewer sets, so fewer bits are needed to choose one.'],
    ['A direct-mapped cache needs a replacement policy such as LRU.', false, 'Each block has only one possible line, so there is nothing to choose.'],
    ['Compulsory misses can be reduced by using larger blocks.', true, 'One miss brings in more neighbouring words.'],
    ['Doubling the capacity of a cache halves its compulsory misses.', false, 'The first access to a block misses whatever the capacity.'],
    ['With LRU replacement, a fully associative cache of larger capacity never has more misses on the same access sequence.', true, 'LRU is a stack algorithm: the larger cache always contains everything the smaller one does.'],
    ['For a program that writes the same word many times, a write-back cache generates less memory traffic than a write-through cache.', true, 'Write-back sends the block once, when it is evicted; write-through sends every write.'],
    ['Using write-allocate means that a write miss brings the block into the cache.', true, 'The block is fetched and then written, so later writes to it can hit.'],
  ],
})
pool({
  id: 'coa-pool-io', s, tp: 'io', m: 1, tpl: 'coa.intr', tags: ['interrupts', 'dma', 'io-transfer-modes'], basis: ['cse-2024-1-cs-5', 'cse-2025-1-cs-1', 'cse-2026-2-cs-8'],
  idea: 'Follow who moves the data (CPU or DMA controller) and what the CPU does when an interrupt arrives.',
  items: [
    ['In programmed I/O, the CPU repeatedly checks the status of the device.', true, 'That busy-waiting is what makes it slow for the CPU.'],
    ['In interrupt-driven I/O, each word is still moved between the device and memory by the CPU.', true, 'The interrupt only removes the waiting, not the copying.'],
    ['With DMA, the CPU is interrupted after every word that is transferred.', false, 'The controller interrupts once, when the whole block is finished.'],
    ['The CPU normally completes the current instruction before it services an interrupt.', true, 'Interrupts are checked at the end of each instruction cycle.'],
    ['With vectored interrupts, the interrupting device supplies information that identifies its service routine.', true, 'The vector leads straight to the routine, so no polling of devices is needed.'],
    ['The address of the next instruction is saved before control moves to the interrupt service routine.', true, 'The program counter must be restored to resume the program.'],
    ['Non-maskable interrupts can be ignored by clearing the interrupt-enable flag.', false, 'They are always accepted; only maskable ones obey the flag.'],
    ['In burst mode, the DMA controller keeps the bus until the whole block is transferred.', true, 'In cycle stealing it takes the bus for one word at a time.'],
    ['DMA needs no action from the CPU at all, not even to start the transfer.', false, 'The CPU loads the start address, count and direction into the controller.'],
    ['In a daisy chain, a device closer to the CPU has a higher priority.', true, 'It receives the acknowledge signal first and can stop it from passing on.'],
    ['Memory-mapped I/O needs special I/O instructions such as IN and OUT.', false, 'Device registers share the memory address space and use ordinary load and store instructions.'],
  ],
})
pool({
  id: 'coa-pool-isa', s, tp: 'isa', m: 1, tpl: 'coa.addrmode', tags: ['isa', 'addressing-modes', 'risc'], basis: ['cse-2025-2-cs-18', 'cse-2026-1-cs-4', 'cse-2026-1-cs-5'],
  idea: 'The instruction set architecture is what a machine-language programmer can see. How the hardware achieves it is organisation.',
  items: [
    ['The set of addressing modes is part of the instruction set architecture.', true, 'A programmer must know the modes to write machine code.'],
    ['The number of pipeline stages is part of the instruction set architecture.', false, 'It is an implementation choice; programs run correctly with any number of stages.'],
    ['The size of the cache is part of the instruction set architecture.', false, 'It affects speed, not the meaning of programs.'],
    ['The number of general-purpose registers visible to the programmer is part of the instruction set architecture.', true, 'Instructions name these registers directly.'],
    ['In PC-relative addressing, the code can be moved in memory without changing the branch offsets.', true, 'The distance between the branch and its target stays the same.'],
    ['In immediate addressing, the operand is fetched from memory by a separate data access.', false, 'The operand is inside the instruction itself.'],
    ['Register-indirect addressing needs one memory access to read the operand.', true, 'The register holds the address of the operand.'],
    ['Memory-indirect addressing needs two memory accesses to read the operand.', true, 'The first reads the address and the second reads the operand.'],
    ['In a load-store architecture, an ADD instruction may take one operand from memory.', false, 'Only load and store instructions access memory; arithmetic uses registers.'],
    ['Base-plus-offset addressing suits access to a field of a structure.', true, 'The base register points to the structure and the offset selects the field.'],
    ['Auto-increment addressing is useful for stepping through an array.', true, 'The register moves to the next element after each access.'],
    ['Fixed-length instructions make decoding in a pipeline harder than variable-length instructions.', false, 'Fixed length is easier: the next instruction address and the fields are known before decoding.'],
  ],
})
pool({
  id: 'coa-pool-pipe', s, tp: 'pipeline', m: 1, tpl: 'coa.hazard', tags: ['pipelining', 'forwarding', 'hazards'], basis: ['cse-2024-1-cs-20', 'cse-2026-1-cs-6'],
  idea: 'Name the hazard first (structural, data or control). Then ask whether the value or the resource can be ready in time.',
  items: [
    ['Operand forwarding removes every stall caused by RAW dependences in a 5-stage pipeline.', false, 'An instruction right after a load that uses the loaded value still waits one cycle.'],
    ['Using separate instruction and data caches removes a structural hazard between IF and MEM.', true, 'The two stages no longer compete for one memory port.'],
    ['Pipelining increases throughput but does not reduce the latency of a single instruction.', true, 'Latch delays can even make one instruction take slightly longer.'],
    ['Branch prediction can remove control stalls when the prediction is correct.', true, 'The fetched instructions are then the right ones and nothing is flushed.'],
    ['A WAR dependence causes a stall in a simple in-order 5-stage pipeline.', false, 'Reads happen in ID, before any later instruction reaches WB.'],
    ['Register renaming can remove WAR and WAW dependences.', true, 'They come from reusing names, not from the flow of data.'],
    ['Register renaming can remove RAW dependences.', false, 'RAW is a true dependence: the value really is needed.'],
    ['In a delayed branch, the instruction in the delay slot executes whether or not the branch is taken.', true, 'That is why the compiler must place a useful and safe instruction there.'],
    ['Increasing the number of pipeline stages always increases performance.', false, 'Latch overhead and larger branch penalties set a limit.'],
    ['Reordering instructions by the compiler can remove some load-use stalls.', true, 'An independent instruction is placed between the load and its use.'],
  ],
})
