/*
  Two versions of a rule, and a case so small that it can be counted. Every case draws the truth first, counts it, and
  only then puts its numbers into both versions.
*/
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type Hue, type PipePanel, type Tone } from '../picture.ts'
import { schedule, STAGES, type Line } from '../rules/whole.ts'

interface Version { tex: string; value: number }
export interface Case { name: string; question: string; ask: string; versions: [Version, Version]; unit: string; small: string; smallWhy: string; draw: Panel; truth: number; count: string; countWhy: string; end: string }

const HUES: Hue[] = ['control', 'register', 'alu', 'memory', 'io']
const line = (id: string, name: string, cells: [at: number, v: string, hue?: Hue, tone?: Tone][]) => ({ id, name, cells: cells.map(([at, v, hue, tone]) => ({ at, v, ...(hue ? { hue } : {}), ...(tone ? { tone } : {}) })) })
const pipe = (cycles: number, rows: PipePanel['rows']): PipePanel => ({ id: 'small', kind: 'pipe', cycles, rows })
const table = (cols: string[], rows: { cells: string[]; tone?: Tone }[]): TablePanel => ({ id: 'small', kind: 'table', cols, rows: rows.map((r, i) => ({ id: `r${i}`, ...r })) })
const last = (p: PipePanel) => Math.max(...p.rows.flatMap((r) => r.cells.map((c) => c.at)))

export const CASES: Record<string, () => Case> = {
  pipe: () => {
    const [k, n] = [3, 2]
    const draw = pipe(5, Array.from({ length: n }, (_, i) => line(`i${i}`, `I${i + 1}`, Array.from({ length: k }, (_, s) => [i + s + 1, `S${s + 1}`, HUES[s]]))))
    return {
      name: 'Pipeline', question: 'n instructions in a pipeline of k stages', ask: 'Is it k + n cycles, or one less?', unit: 'cycles',
      versions: [{ tex: 'k + n', value: k + n }, { tex: 'k + n - 1', value: k + n - 1 }],
      small: 'Two instructions, three stages', smallWhy: 'Small enough to draw in ten seconds. The second one starts one cycle after the first.',
      draw, truth: last(draw), count: `Count the cycles: ${last(draw)}`, countWhy: 'The first needs all three. The second adds only one more.',
      end: 'The first instruction pays for the whole way, every further one adds a single cycle.',
    }
  },
  sets: () => {
    const [lines, ways] = [8, 2]
    const rows: { cells: string[] }[] = []
    for (let l = 0; l < lines; l += ways) rows.push({ cells: [`set ${rows.length}`, ...Array.from({ length: ways }, (_, w) => `line ${l + w}`)] })
    return {
      name: 'Sets', question: 'How many sets has a cache with several ways?', ask: 'Do you divide by the ways, or multiply?', unit: 'sets',
      versions: [{ tex: String.raw`\text{lines} \times \text{ways}`, value: lines * ways }, { tex: String.raw`\text{lines} / \text{ways}`, value: lines / ways }],
      small: 'Eight lines, two in each set', smallWhy: 'Write the lines down, two in every row. A row is a set.',
      draw: table(['Set', ...Array.from({ length: ways }, (_, w) => `Way ${w}`)], rows), truth: rows.length, count: `Count the rows: ${rows.length}`, countWhy: 'Every way takes lines away from the number of sets. The lines do not become more.',
      end: 'More ways, fewer sets: the index gets shorter and the tag longer.',
    }
  },
  average: () => {
    const [hit, memory] = [1, 4]
    const draw = pipe(6, [line('c', 'cache', [[1, 'ask', 'memory']]), line('m', 'memory', Array.from({ length: memory }, (_, i) => [hit + 1 + i, 'read', 'io']))])
    return {
      name: 'Average time', question: 'The cache is asked first, and memory only after a miss', ask: 'What does a miss cost: memory alone, or both?', unit: 'ns',
      versions: [{ tex: String.raw`h\,t_c + (1-h)\,t_m`, value: memory }, { tex: String.raw`t_c + (1-h)\,t_m`, value: hit + memory }],
      small: 'Nothing is ever found: h = 0', smallWhy: `The cache answers after ${hit} ns: not here. Only then does memory start, and it needs ${memory} ns.`,
      draw, truth: last(draw), count: `Every access takes ${last(draw)} ns`, countWhy: 'The time in which the cache was asked in vain is not given back.',
      end: 'The first version is right as well, but only when cache and memory are asked at the same time. The words of the question decide.',
    }
  },
  amdahl: () => {
    const [work, s] = [6, 2]
    const draw = pipe(6, [line('a', 'before', Array.from({ length: work }, (_, i) => [i + 1, 'x', 'alu'])), line('b', 'after', Array.from({ length: work / s }, (_, i) => [i + 1, 'xx', 'alu']))])
    return {
      name: 'Speedup', question: 'A share p of the time is made s times as fast', ask: 'Does s stand above or below?', unit: 'times as fast',
      versions: [{ tex: String.raw`\dfrac{1}{(1-p) + p\,s}`, value: 1 / s }, { tex: String.raw`\dfrac{1}{(1-p) + p/s}`, value: s }],
      small: 'Everything becomes twice as fast: p = 1', smallWhy: 'Two pieces of work are now done in the time of one.',
      draw, truth: work / last({ ...draw, rows: [draw.rows[1]] }), count: `${work} steps become ${work / s}: twice as fast`, countWhy: 'With p = 1 nothing is left behind, so the whole must gain as much as the part.',
      end: 'The improved share takes less time, so it is divided by s. The first version would make a machine slower.',
    }
  },
  words: () => {
    const [block, bytes] = [4, 4]
    return {
      name: 'Unit of an address', question: '16 bytes in a block; memory is word addressable', ask: 'A word has 4 bytes. The habit says: 16 bytes, so 4 bits of offset. Is it so here?', unit: 'bits',
      versions: [{ tex: String.raw`\log_2(\text{bytes in a block})`, value: Math.log2(block * bytes) }, { tex: String.raw`\log_2(\text{addresses in a block})`, value: Math.log2(block) }],
      small: 'Write down the addresses of one block', smallWhy: 'Each address stands for a whole word. A single byte has no address of its own.',
      draw: table(['Address', 'Last bits', 'Bytes in it'], Array.from({ length: block }, (_, i) => ({ cells: [String(i), i.toString(2).padStart(2, '0'), String(bytes)] }))), truth: Math.log2(block), count: `${block} addresses, so ${Math.log2(block)} bits`, countWhy: 'The changed word was “word addressable”. With it, the size in bytes no longer gives the offset.',
      end: 'With byte addresses both versions agree. That is why the habit works so often.',
    }
  },
  load: () => {
    const code: Line[] = [{ op: 'LOAD', text: 'LOAD R1', writes: 1, reads: [5] }, { op: 'ADDI', text: 'ADD …, R1', writes: 2, reads: [1] }]
    const cycles = schedule(code)
    const draw = pipe(cycles.length, code.map((c, k) => line(`i${k}`, c.text, cycles.flatMap((x, t) => STAGES.flatMap((s, j) => (x[s] === k ? [[t + 1, s, HUES[j], t && cycles[t - 1][s] === k ? 'bad' : undefined] as [number, string, Hue, Tone | undefined]] : []))))))
    const bubbles = cycles.filter((c) => c.bubble).length
    return {
      name: 'Forwarding', question: 'Values are forwarded, and the line before is a LOAD', ask: 'The habit says: with forwarding nobody waits. Is it so here?', unit: 'cycle lost',
      versions: [{ tex: String.raw`\text{an ALU result: ready after X}`, value: 0 }, { tex: String.raw`\text{a loaded value: ready after M}`, value: 1 }],
      small: 'Two lines, drawn cycle by cycle', smallWhy: 'ADD wants to be in X while LOAD is still reading memory in M.',
      draw, truth: bubbles, count: `ADD stays in D one cycle longer`, countWhy: 'Forwarding hands a value over as soon as it exists. Here it exists one cycle later.',
      end: 'The changed word was LOAD. Forwarding takes away the waiting after ALU instructions, not all waiting.',
    }
  },
  steps: () => {
    const [times, n] = [[1, 3, 1], 2]
    const rows: PipePanel['rows'] = []
    let free = times.map(() => 0)
    for (let i = 0; i < n; i++) {
      let t = 0
      const cells: [number, string, Hue][] = []
      free = times.map((need, s) => {
        const from = Math.max(t, free[s])
        for (let c = 0; c < need; c++) cells.push([from + c + 1, `S${s + 1}`, HUES[s]])
        t = from + need
        return t
      })
      rows.push(line(`i${i}`, `I${i + 1}`, cells))
    }
    const draw = pipe(9, rows)
    return {
      name: 'A slow stage', question: 'Three stages, and stage 2 takes 3 cycles', ask: 'Two instructions. The habit says: k + n − 1 = 4 cycles. Is it so here?', unit: 'cycles',
      versions: [{ tex: 'k + n - 1', value: times.length + n - 1 }, { tex: String.raw`T_1 + (n-1)\,t_{\text{slowest}}`, value: times.reduce((a, b) => a + b, 0) + (n - 1) * Math.max(...times) }],
      small: 'Draw both instructions', smallWhy: 'The second one finds stage 2 taken and has to stand in front of it.',
      draw, truth: last(draw), count: `Count the cycles: ${last(draw)}`, countWhy: 'The changed word was “takes 3 cycles”. The next one can only follow every 3 cycles.',
      end: 'k + n − 1 is the special case in which every stage needs exactly one cycle.',
    }
  },
}

export const views: Views = {
  doubt: view<{ about: string[] }>({
    problems: (d) => d.about.filter((a) => !CASES[a]).map((a) => `there is no case “${a}”`),
    controls: (d) => (d.about.length < 2 ? [] : [{ kind: 'choice', key: 'about', label: 'Which case?', options: d.about.map((a) => [a, CASES[a]().name]) }]),
    make: (d, input) => {
      const q = CASES[String(input.about ?? d.about[0])]()
      const right = q.versions.findIndex((v) => Math.abs(v.value - q.truth) < 1e-9)
      const c = computer('Which of the two is right?')
      const both = (step: 'ask' | 'put' | 'end'): Panel => ({
        id: 'two', kind: 'formula',
        lines: q.versions.map((v, i) => ({ id: `v${i}`, tex: step === 'ask' ? v.tex : String.raw`${v.tex} \;\to\; ${+v.value.toFixed(2)}`, tone: step === 'end' ? (i === right ? 'done' : 'gone') as Tone : undefined })),
      })
      c.step(q.question, q.ask, [both('ask')])
      c.step(q.small, q.smallWhy, [both('ask'), q.draw])
      c.step(q.count, q.countWhy, [both('ask'), q.draw], { result: `counted: ${+q.truth.toFixed(2)} ${q.unit}` })
      c.step('Now put the numbers into both', `One of them gives ${+q.truth.toFixed(2)}, the other ${+q.versions[1 - right].value.toFixed(2)}.`, [both('put'), q.draw], { result: `counted: ${+q.truth.toFixed(2)} ${q.unit}` })
      c.step(`The ${right ? 'second' : 'first'} one is right`, q.end, [both('end'), q.draw])
      return c.done()
    },
  }),
}
