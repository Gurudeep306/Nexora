/*
  Nexora Motion, compiler: the pictures of chapter 12 (Part J). The work is in
  ../flow/. How to write one: docs/ui/compiler-figures.md.
*/
import { allExprs, kindOf, readGraph, reused, SHAPE, solve, tight, universe, constants, type Block, type Kind } from '../flow/analyses.ts'
import { and, EQUATIONS, follow, rounds, sweep, twoLines, values, walk } from '../flow/pictures.ts'
import { readProgram } from '../flow/program.ts'
import { view, type Control, type Input, type Views } from '../view.ts'

interface Graphs {
  graphs: { name: string; lines: string[] }[]
}
const graphControl = (d: Graphs): Control => ({ kind: 'lines', key: 'graph', label: 'Your own blocks: B1: x = 1; y = x -> B2 B3', tries: d.graphs, max: 420 })
const own = (i: Input): Block[] => readGraph(i.graph.split('\n'))
/** The end line of a short program, `live: a b`, names what is needed later. */
const cutEnd = (lines: string[]) => {
  const at = lines.findIndex((l) => /^\s*live\b/.test(l))
  const end = at < 0 ? [] : (lines[at].replace(/^\s*live\s*:?/, '').match(/[A-Za-z_]\w*/g) ?? [])
  return { lines: lines.filter((_, i) => i !== at), end: [...new Set(end)].sort() }
}

export const views: Views = {
  /** IN and OUT of one analysis, round by round. */
  rounds: view<Graphs & { kind: Kind }>({
    controls: (d) => [graphControl(d)],
    make: (d, i) => rounds(own(i), d.kind),
  }),
  /** The four analyses of one shape on the same graph. */
  four: view<Graphs>({
    controls: () => [
      { kind: 'choice', key: 'way', label: 'Direction', options: [['back', 'Backward'], ['on', 'Forward']], value: 'back' },
      { kind: 'choice', key: 'join', label: 'At a join', options: [['any', 'Any path'], ['all', 'All paths']], value: 'any' },
    ],
    make: (d, i) => rounds(readGraph(d.graphs[0].lines), kindOf(i.way === 'back', i.join === 'all')),
  }),
  walk: view<Graphs & { asks: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ask', label: 'Ask: x after B1', tries: d.asks, max: 20 }, ...(d.graphs.length > 1 ? [graphControl(d)] : [])],
    make: (d, i) => {
      const g = i.graph ? own(i) : readGraph(d.graphs[0].lines)
      const q = /^(\w+) (after|before) (\w+)$/.exec(i.ask.trim())
      if (!q) throw new Error('Ask like this: x after B1, or x before B2.')
      const b = g.find((x) => x.name === q[3])
      if (!b) throw new Error(`There is no block ${q[3]}.`)
      if (!universe(g, 'live').includes(q[1])) throw new Error(`No block uses ${q[1]}.`)
      return walk(g, q[1], { block: b.name, line: q[2] === 'after' ? b.lines.length : 0 })
    },
  }),
  follow: view<Graphs & { asks: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'ask', label: 'An expression of the graph', tries: d.asks, max: 14 }],
    make: (d, i) => {
      const g = readGraph(d.graphs[0].lines)
      const e = allExprs(g).find((x) => tight(x) === tight(i.ask))
      if (!e) throw new Error(`The blocks do not compute that. They compute ${and(allExprs(g).map(tight))}.`)
      return follow(g, e)
    },
  }),
  values: view<Graphs>({
    controls: (d) => [graphControl(d)],
    make: (_, i) => values(own(i)),
  }),
  two: view<{ programs: { name: string; lines: string[] }[]; eq?: string }>({
    controls: (d) => [
      { kind: 'choice', key: 'eq', label: 'OUT(S1) is', options: Object.entries(EQUATIONS).map(([k, e]) => [k, e.name]), value: d.eq },
      { kind: 'lines', key: 'code', label: 'Two statements, and what is live after them', tries: d.programs, max: 80 },
    ],
    make: (_, i) => {
      const { lines, end } = cutEnd(i.code.split('\n'))
      const p = readProgram(lines, 2)
      if (p.length !== 2) throw new Error('Write exactly two statements, then a line such as live: a d.')
      return twoLines(p, end, i.eq)
    },
  }),
  sweep: view<{ programs: { name: string; lines: string[] }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'code', label: 'Your lines, then live: x y', tries: d.programs, max: 160 }],
    make: (_, i) => {
      const { lines, end } = cutEnd(i.code.split('\n'))
      return sweep(readProgram(lines, 8), end)
    },
  }),
  /** Task: type some IN and OUT sets. The lesson prints the program above every task of this file. */
  sets: view<{ graph: string[]; kind: Kind; gaps: string[] }>({
    problems: (d) => d.gaps.filter((x) => !/^(IN|OUT) \w+$/.test(x)).map((x) => `“${x}” is not a gap such as IN B2`),
    task: (d) => {
      const g = readGraph(d.graph)
      const s = solve(g, d.kind)
      const name = (gap: string) => gap.replace(' ', '[') + ']'
      const right = (gap: string) => {
        const [side, b] = gap.split(' ')
        return (side === 'IN' ? s.IN : s.OUT)[b].map(tight)
      }
      const read = (t: string) => [...new Set(t.replace(/[{}∅]/g, ' ').replace(/\s*([-+*/%])\s*/g, '$1').split(/[\s,]+/).filter((x) => x && x !== 'none'))]
      return {
        ask: `${SHAPE[d.kind].name} of the program above: type each set, such as ${d.kind === 'live' ? 'a, b' : d.kind === 'reach' ? 'd1, d2' : 'a+b, c*2'}, or none.`,
        clue: d.kind === 'live' ? 'Start at the last block. OUT collects the IN of the blocks after it. Then remove what the block writes and add what it reads first.' : 'Start at the first block. IN keeps what arrives on every arrow.',
        gaps: d.gaps.map((k) => ({ key: k, label: name(k), max: 40 })),
        answer: Object.fromEntries(d.gaps.map((k) => [k, right(k).join(', ') || 'none'])),
        check: (given) => {
          const bad = d.gaps.find((k) => read(given[k]).sort().join() !== [...right(k)].sort().join())
          if (!bad) return { ok: true, say: 'Right. All sets are final.' }
          const got = read(given[bad])
          const more = got.filter((x) => !right(bad).includes(x))
          return { ok: false, say: more.length ? `${name(bad)}: ${and(more)} should not be there. Watch the sets move.` : `${name(bad)}: ${and(right(bad).filter((x) => !got.includes(x)))} is missing. Watch the sets move.`, show: rounds(g, d.kind) }
        },
      }
    },
  }),
  /** Task: compute again, or reuse? One gap for each line with an expression in the named blocks. */
  reuse: view<{ graph: string[]; blocks: string[] }>({
    task: (d) => {
      const g = readGraph(d.graph)
      const r = reused(g)
      const rows = g.filter((b) => d.blocks.includes(b.name)).flatMap((b) => b.lines.flatMap((l, line) => (l.expr ? [{ key: `${b.name}.${line}`, block: b.name, line, l }] : [])))
      const yes = (x: (typeof rows)[number]) => r.some((y) => y.block === x.block && y.line === x.line)
      const word = (x: (typeof rows)[number]) => (yes(x) ? 'reuse' : 'compute again')
      return {
        ask: 'In the program above, which lines can reuse an old value?',
        clue: 'Two questions for each expression: is it computed on every path, and are its operands untouched since?',
        gaps: rows.map((x) => ({ key: x.key, label: `${x.block}: ${x.l.text}`, options: ['reuse', 'compute again'] })),
        answer: Object.fromEntries(rows.map((x) => [x.key, word(x)])),
        check: (given) => {
          const bad = rows.find((x) => given[x.key] !== word(x))
          if (!bad) return { ok: true, say: 'Right.' }
          return { ok: false, say: `Look at ${tight(bad.l.expr!)} in ${bad.block} again.`, show: follow(g, bad.l.expr!) }
        },
      }
    },
  }),
  /** Task: what is each variable at the end of a block? */
  constant: view<{ graph: string[]; block: string; names: string[] }>({
    task: (d) => {
      const g = readGraph(d.graph)
      const { OUT } = constants(g)
      const word = (n: string) => (typeof OUT[d.block][n] === 'number' ? String(OUT[d.block][n]) : 'not a constant')
      return {
        ask: `Constants in the program above: what is known after ${d.block}? Type a number or no.`,
        clue: 'At a join two different numbers become “not a constant”, even if every later sum would come out the same.',
        gaps: d.names.map((n) => ({ key: n, label: n, max: 16 })),
        answer: Object.fromEntries(d.names.map((n) => [n, word(n)])),
        check: (given) => {
          const say = (t: string) => (/^-?\d+$/.test(t.trim()) ? t.trim() : 'not a constant')
          const bad = d.names.find((n) => say(given[n]) !== word(n))
          return bad ? { ok: false, say: `${bad} is ${word(bad)} there.`, show: values(g) } : { ok: true, say: 'Right.' }
        },
      }
    },
  }),
}
