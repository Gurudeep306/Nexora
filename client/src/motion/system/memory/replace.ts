/* Page replacement: a reference string runs through the frames, and somebody must leave. The rule decides, or the reader. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { system, type FramesPanel, type NetLesson, type PicksPanel } from '../picture.ts'
import { faults, next, readRefs, run, type Rule, type Seen } from '../rules/pages.ts'

export interface Told {
  strings: string[]
  frames: number
  /** The rules to compare; the first one plays first. */
  rules: Rule[]
  /** The reader may choose the victims. */
  mine?: boolean
}
export const RULES: Record<Rule, { name: string; say: string }> = {
  fifo: { name: 'FIFO', say: 'Who came first leaves' },
  lru: { name: 'LRU', say: 'Who was not used for longest leaves' },
  opt: { name: 'OPT', say: 'Who is needed last leaves' },
  clock: { name: 'Second chance', say: 'A used page is spared once' },
  enh: { name: 'Two marks', say: 'Spare used pages, then changed ones' },
  lfu: { name: 'LFU', say: 'Who was used least often leaves' },
  mfu: { name: 'MFU', say: 'Who was used most often leaves' },
  mru: { name: 'MRU', say: 'Who was used last leaves' },
  lifo: { name: 'LIFO', say: 'Who came last leaves' },
}
export const controls = (d: Told): Control[] => [
  { kind: 'text', key: 'refs', label: 'Pages in order', tries: d.strings, max: 60 },
  { kind: 'number', key: 'n', label: 'Frames', min: 1, max: 5, value: d.frames },
  { kind: 'tap', key: 'rule', label: 'Rule', options: [...d.rules, ...(d.mine ? ['mine'] : [])], value: d.rules[0] },
]
const and = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const stamp = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

export function tell(d: Told, input: Input): NetLesson {
  const refs = readRefs(input.refs)
  const n = Number(input.n)
  const id = stamp(`${input.refs}/${n}`)
  const m = input.rule.match(/^mine(?::(\w+):(\d*))?$/)
  const chosen = m && m[1] === id ? [...m[2]].map(Number) : []
  const rule: Rule | 'mine' = m ? 'mine' : (input.rule as Rule)
  const { seen, asks } = run(refs, n, rule, chosen)
  const all = d.rules.map((r) => ({ r, f: faults(run(refs, n, r).seen) }))
  const best = faults(run(refs, n, 'opt').seen)
  const kinds = [...new Set(refs.map((r) => r.page))].sort((a, b) => a - b)
  const marks = rule === 'clock' || rule === 'enh'
  const writes = refs.some((r) => r.write)

  /** What the rule looks at, written on every page. */
  const sub = (f: Seen['frames'][number], i: number) => {
    const at = next(refs, f.page, i)
    if (rule === 'fifo' || rule === 'lifo') return `came ${f.came + 1}`
    if (rule === 'opt' || rule === 'mine') return at === Infinity ? 'never' : `next ${at + 1}`
    if (rule === 'lfu' || rule === 'mfu') return times(f.times)
    return `used ${f.used + 1}`
  }
  const memory = (s: Seen, ask = false): FramesPanel => {
    return {
      id: 'mem', kind: 'frames', hand: marks ? s.hand : undefined,
      frames: Array.from({ length: n }, (_, k) => ({
        id: String(k), name: String(k), mark: marks && s.frames[k] ? `R ${Number(s.frames[k].ref)}${rule === 'enh' ? ` D ${Number(s.frames[k].dirty)}` : ''}` : undefined, tone: ask ? ('now' as const) : undefined,
        tap: ask ? { label: `Send page ${s.frames[k].page} away`, set: { key: 'rule', value: `mine:${id}:${chosen.join('')}${k}` } } : undefined,
      })),
      pages: [
        // The player's own choice is made without knowing the future; it is shown once the choice is made.
        ...s.frames.map((f, k) => ({ id: String(f.page), name: String(f.page), at: k, sub: rule === 'mine' ? (f.used === f.came ? `came ${f.came + 1}` : `used ${f.used + 1}`) : sub(f, s.i), dirty: writes && f.dirty, tone: (ask ? undefined : k === s.slot ? (s.hit ? 'seen' : 'now') : undefined) as Tone | undefined })),
        ...(!ask && s.victim !== undefined ? [{ id: String(s.victim), name: String(s.victim), at: s.slot, out: true, dirty: s.saved, tone: 'gone' as const }] : []),
      ],
      disk: kinds.map((p) => ({ id: String(p), name: String(p), tone: !ask && !s.hit && p === s.page ? ('now' as const) : undefined })),
    }
  }
  const sheet = (k: number, ask = false): BitsPanel => ({
    id: 'sheet', kind: 'bits', wrap: 10,
    rows: [
      { id: 'ref', name: 'Page', cells: refs.map((r, i) => ({ v: `${r.page}${r.write ? 'w' : ''}`, tone: i === k ? ('now' as const) : i > k ? ('gone' as const) : undefined })) },
      ...Array.from({ length: n }, (_, f) => ({ id: `f${f}`, name: `Frame ${f}`, cells: refs.map((_, i) => {
        const s = i <= k && !(ask && i === k) ? seen[i] : undefined
        return { v: s?.frames[f] ? String(s.frames[f].page) : '', tone: s && s.slot === f ? ((s.hit ? 'done' : i === k ? 'now' : 'seen') as Tone) : undefined }
      }) })),
      { id: 'fault', name: 'Fault', cells: refs.map((_, i) => ({ v: i <= k && !(ask && i === k) ? (seen[i].hit ? '·' : 'F') : '', tone: i === k && !ask ? ((seen[i].hit ? 'done' : 'bad') as Tone) : undefined })) },
    ],
  })
  const soFar = faults(seen)
  const picks = (over: boolean): PicksPanel => ({
    id: 'rules', kind: 'picks', title: 'Page faults of every rule. Tap one to watch it',
    rows: [
      ...all.map(({ r, f }) => ({ id: r, name: RULES[r].name, say: RULES[r].say, v: String(f), share: f / refs.length, tone: r === rule ? ('now' as const) : undefined, set: { key: 'rule', value: r } })),
      ...(d.mine ? [{ id: 'mine', name: 'You', say: rule === 'mine' ? 'Tap the page that has to leave' : 'Choose who leaves', v: rule === 'mine' && (over || soFar) ? String(soFar) : 'play', share: rule === 'mine' ? soFar / refs.length : 0, tone: rule === 'mine' ? ('now' as const) : undefined, set: { key: 'rule', value: 'mine' } }] : []),
    ],
  })

  const c = system('Which page has to leave')
  const why = (s: Seen, prev?: Seen): string => {
    if (s.hit) return rule === 'fifo' ? 'It lies in a frame already, so nothing is fetched. FIFO does not even notice: the order of coming stays the same.' : rule === 'lru' ? 'It lies in a frame already, so nothing is fetched. But LRU notes the time: now it is the one used last.' : marks ? 'It lies in a frame already, so nothing is fetched. The hardware sets its mark R to 1.' : 'It lies in a frame already, so nothing is fetched.'
    if (s.victim === undefined) return `It is not in memory: a page fault. Frame ${s.slot} is still empty, so nobody has to leave.`
    const old = prev!.frames
    const v = old[s.slot]
    const list = (f: (x: (typeof old)[number]) => string) => old.map((x) => `${x.page} ${f(x)}`).join(', ')
    const save = s.saved ? ` ${s.victim} was changed, so it is written to the disk first: two trips.` : ''
    const then = (t: string) => t + save
    if (rule === 'mine') { const j = next(refs, s.victim, s.i); return then(j === Infinity ? `You sent ${s.victim} away, and it is never needed again. No rule could do better.` : `You sent ${s.victim} away. It is needed again at place ${j + 1}, and will have to be fetched.`) }
    if (rule === 'fifo') return then(`${list((x) => `came at ${x.came + 1}`)}. ${v.page} came first, so it leaves. Whether it is still in use, nobody asks.`)
    if (rule === 'lru') return then(`${list((x) => `was used at ${x.used + 1}`)}. ${v.page} was not used for the longest time, so it leaves.`)
    if (rule === 'opt') return then(`${list((x) => { const j = next(refs, x.page, s.i); return j === Infinity ? 'is never needed again' : `is needed at ${j + 1}` })}. The one needed last leaves. Only somebody who knows the future can do this.`)
    if (marks) return then(`${s.spared.length ? `The hand passes ${and(s.spared)}: ${s.spared.length > 1 ? 'their marks go' : 'its mark goes'} from 1 to 0, a second chance. ` : ''}${s.spared.includes(s.victim) ? `Everybody had the mark, so the hand comes round to ${s.victim}, and it leaves.` : `At ${s.victim} the mark is 0, so it leaves.`}`)
    if (rule === 'lfu' || rule === 'mfu') return then(`${list((x) => `was used ${times(x.times)}`)}. ${v.page} leaves.`)
    return then(`${v.page} ${rule === 'mru' ? 'was used last' : 'came last'}, so it leaves.`)
  }
  seen.forEach((s, i) => c.step(s.hit ? `Page ${s.page} is there` : s.victim === undefined ? `Page ${s.page} comes in` : `Page ${s.page} comes in, ${s.victim} leaves`, why(s, seen[i - 1]), [memory(s), sheet(i), picks(false)], { result: i === refs.length - 1 ? `${soFar} page faults in ${refs.length} touches${soFar > best ? `; the least possible is ${best}` : ', and fewer is not possible'}` : undefined }))
  if (asks !== undefined) c.step(`Page ${refs[asks].page} must come in. Who leaves?`, 'All frames are full. Tap the page you want to send away. The row of pages shows what is needed next.', [memory(seen.at(-1)!, true), sheet(asks, true), picks(false)])
  const lesson = c.done()
  // After a choice the figure goes on at the reference that was waiting for it.
  if (chosen.length) {
    const swaps = seen.filter((s) => s.victim !== undefined)
    lesson.at = swaps[Math.min(chosen.length, swaps.length) - 1]?.i
    lesson.on = true
  }
  return lesson
}
