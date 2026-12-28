/* Something to answer: the reader says hit or miss, cuts an address, names who leaves. A wrong answer plays the case. */
import type { Task } from '../../compiler/view.ts'
import type { Policy } from '../rules/cache.ts'
import { binary, fields, reads, run, split } from '../rules/cache.ts'
import { POLICY } from './common.ts'
import { readAddress, splitLesson } from './address.ts'
import { runLesson } from './run.ts'

export interface GuessData { list: string; lines: number; ways?: number; per?: number; policy?: Policy; /** Ask for the block that leaves instead of hit or miss. */ leaves?: boolean }
export function guessTask(d: GuessData): Task {
  const asked = d.list.split(',').map((t) => Number(t))
  const ways = d.ways ?? 1
  const policy = d.policy ?? 'lru'
  const es = run(reads(asked.map((a) => Math.floor(a / (d.per ?? 1)))), { sets: d.lines / ways, ways, policy })
  const show = () => runLesson({ tries: [d.list], lines: d.lines, ways, per: d.per, policy, queue: d.leaves }, { list: d.list })
  const turns = es.map((e, i) => ({ e, i })).filter(({ e }) => !d.leaves || e.out)
  const right = ({ e }: (typeof turns)[number]) => (d.leaves ? String(e.out!.block) : e.hit ? 'hit' : 'miss')
  return {
    ask: d.leaves ? `The list is ${d.list}. The cache has ${ways} lines, a block may stand in any of them, and the rule is ${POLICY[policy]}. Which block leaves each time?` : `The cache is empty. ${d.lines} lines, ${ways === 1 ? 'one place for each block' : ways === d.lines ? 'any place' : `${ways} in a set`}${d.per ? `, ${d.per} words in a block` : ''}. Hit or miss?`,
    clue: d.leaves ? 'Keep the queue on paper, the next one to go at its front.' : d.per ? 'Divide each address by the size of a block first.' : 'Write down what stands in the lines after every step.',
    gaps: turns.map(({ i }) => ({ key: `g${i}`, label: d.leaves ? `${asked[i]} comes in, out goes` : `${i + 1}. ${d.per ? 'word' : 'block'} ${asked[i]}`, options: d.leaves ? [...new Set(asked)].sort((a, b) => a - b).map(String) : ['hit', 'miss'] })),
    answer: Object.fromEntries(turns.map((t) => [`g${t.i}`, right(t)])),
    check: (given) => {
      const bad = turns.find((t) => given[`g${t.i}`] !== right(t))
      return bad ? { ok: false, say: `Look at step ${bad.i + 1}, ${asked[bad.i]}: it is not “${given[`g${bad.i}`]}”. Watch what happens.`, show: show() } : { ok: true, say: 'All right. This is how it runs:', show: show() }
    },
  }
}

export interface CutData { addr: string; bits: number; size: number; block: number; ways?: number }
export function cutTask(d: CutData): Task {
  const ways = d.ways ?? 1
  const f = fields({ bits: d.bits, size: d.size, block: d.block, ways })
  const s = split(readAddress(d.addr, d.bits), f.sets, d.block)
  const what = ways === 1 ? 'line' : 'set'
  const answer = { offset: String(f.offset), index: String(f.index), tag: String(f.tag), set: String(s.set) }
  return {
    ask: `An address has ${d.bits} bits. The cache holds ${d.size} bytes in blocks of ${d.block}, ${ways === 1 ? 'direct mapped' : `${ways} lines in a set`}. How wide are the fields, and where does ${d.addr} go?`,
    lines: [`${d.addr} = ${binary(readAddress(d.addr, d.bits), d.bits)}`],
    clue: 'Offset from the block, index from the number of sets, and the tag is what is left.',
    gaps: [{ key: 'offset', label: 'Offset, bits', max: 3 }, { key: 'index', label: 'Index, bits', max: 3 }, { key: 'tag', label: 'Tag, bits', max: 3 }, { key: 'set', label: `${what[0].toUpperCase()}${what.slice(1)} (decimal)`, max: 5 }],
    answer,
    check: (given) => {
      const bad = (Object.keys(answer) as (keyof typeof answer)[]).find((k) => given[k]?.trim() !== answer[k])
      const show = splitLesson({ tries: [d.addr], bits: d.bits, size: d.size, block: d.block, ways }, { addr: d.addr })
      return bad ? { ok: false, say: `The ${bad === 'set' ? `number of the ${what}` : bad} is not ${given[bad]?.trim()}. Watch the address being cut.`, show } : { ok: true, say: 'All right.', show }
    },
  }
}
