/* Nexora Motion, discrete, chapter 9: overlapping groups, counted with + and −. */
import { motion } from '../../record.ts'
import { Venn } from '../venn/venn.ts'
import { list, plural, whole } from './text.ts'

export interface Groups {
  ids: string[]
  /** How many are in each region, such as AB: in A and B and in no other group. */
  only: Record<string, number>
  /** The sums over single groups, pairs, triples. */
  s: number[]
  size: Record<string, number>
  union: number
  all?: number
}
/** "125 85 65, 50 35 30, 15, 200": the groups, the pairs (AB AC BC), all three, and everyone. */
export function readGroups(text: string): Groups {
  const parts = text.split(',').map((p) => whole(p, 0, 999))
  const n = parts[0].length
  if (n < 2 || n > 3) throw new Error('Start with the sizes of two or three groups.')
  const ids = ['A', 'B', 'C'].slice(0, n)
  const names = n === 2 ? [['A', 'B'], ['AB']] : [['A', 'B', 'C'], ['AB', 'AC', 'BC'], ['ABC']]
  const size: Record<string, number> = {}
  names.forEach((g, i) => {
    if (parts[i]?.length !== g.length) throw new Error(`Write ${plural(g.length, 'number')} for ${list(g)}${i ? `, after comma ${i}` : ''}.`)
    g.forEach((k, j) => (size[k] = parts[i][j]))
  })
  const last = parts[names.length]
  if (parts.length > names.length + 1 || (last && last.length !== 1)) throw new Error('After the groups and the overlaps comes one number: everyone.')
  const has = (k: string, r: string) => [...k].every((c) => r.includes(c))
  const keys = names.flat()
  const only: Record<string, number> = {}
  for (const k of [...keys].reverse()) only[k] = size[k] - keys.filter((r) => r !== k && has(k, r)).reduce((x, r) => x + only[r], 0)
  for (const k of keys) if (only[k] < 0) throw new Error(`These numbers cannot be true: ${only[k]} would be in ${[...k].join(' and ')} only.`)
  const s = names.map((g) => g.reduce((x, k) => x + size[k], 0))
  const union = keys.reduce((x, k) => x + only[k], 0)
  if (last && last[0] < union) throw new Error(`${union} are in some group already, so everyone cannot be ${last[0]}.`)
  return { ids, only, s, size, union, all: last?.[0] }
}

/** How often every region has been counted, until each is counted once; or the regions filled from the middle. */
export function groups(names: Record<string, string> | undefined, text: string, see: string) {
  const g = readGroups(text)
  const n = g.ids.length
  const m = motion({ id: 'inclusion-groups', eyebrow: 'Inclusion–exclusion', title: 'Every region counted once' })
  const v = new Venn(m, Object.fromEntries(g.ids.map((i) => [i, names?.[i] ?? i])))
  const all = v.where((h) => Object.values(h).some(Boolean))
  const pairs = all.filter((r) => r.length === 2)
  const sizes = (len: number) => Object.keys(g.size).filter((k) => k.length === len).map((k) => g.size[k])
  if (see === 'fill') {
    v.step('Fill the regions from the middle', 'The middle belongs to every group, so its number is part of all the others. Start there and work outwards.')
    for (const r of [...all].sort((a, b) => b.length - a.length || a.localeCompare(b))) {
      v.clear().text(r, g.only[r]).shade(r, 'now')
      const inside = all.filter((x) => x !== r && [...r].every((c) => x.includes(c)))
      v.step(`${[...r].join(' and ')}${r.length < n ? ' only' : ''}: ${g.only[r]}`, inside.length ? `${g.size[r]} in all, less the ${inside.map((x) => g.only[x]).join(' + ')} already written inside: ${g.only[r]} are left.` : 'Given in the question. It is counted in every group and in every pair.')
    }
  } else {
    all.forEach((r) => v.text(r, `×${r.length}`))
    v.shade(all.filter((r) => r.length > 1), 'bad')
    v.step(`Add the groups: ${g.s[0]}`, `${sizes(1).join(' + ')} = ${g.s[0]}. A member of two groups was counted twice${n > 2 ? ', and a member of all three was counted three times' : ''}.`)
    pairs.forEach((r) => v.text(r, '×1'))
    if (n > 2) v.text('ABC', '×0')
    v.clear().shade(n > 2 ? 'ABC' : all, n > 2 ? 'bad' : 'ok')
    v.step(`Subtract the ${n > 2 ? 'pairs' : 'overlap'}: ${g.s[0] - g.s[1]}`, n > 2 ? `${g.s[0]} − (${sizes(2).join(' + ')}) = ${g.s[0] - g.s[1]}. The middle lies in all three pairs, so it lost all three of its counts.` : `${g.s[0]} − ${g.s[1]} = ${g.union}. Now everyone in the two circles is counted once.`)
    if (n > 2) {
      v.text('ABC', '×1').clear().shade(all, 'ok')
      v.step(`Add the middle back: ${g.union}`, `${g.s[0] - g.s[1]} + ${g.s[2]} = ${g.union}. Every region is counted exactly once: + groups, − pairs, + all three.`)
    }
  }
  if (see === 'fill') v.clear().shade(all, 'on')
  if (g.all !== undefined) {
    v.text('-', g.all - g.union).clear().shade('-', 'on')
    v.step(`In no group: ${g.all - g.union}`, `${g.all} in all − ${g.union} in at least one group = ${g.all - g.union}.`)
  } else if (see === 'fill') v.step(`At least one group: ${g.union}`, `Add the regions. No one is in two regions, so nothing is counted twice: ${g.union}.`)
  return v.done()
}

const ASKS: Record<string, [name: string, want: (k: number) => boolean, parts: number[]]> = {
  one: ['exactly one', (k) => k === 1, [1, -2, 3]],
  two: ['exactly two', (k) => k === 2, [0, 1, -3]],
  more: ['at least two', (k) => k > 1, [0, 1, -2]],
}
/** Exactly one, exactly two, at least two: how often each region is counted decides the numbers 1, −2, 3. */
export function exactly(names: Record<string, string> | undefined, text: string, ask: string) {
  const g = readGroups(text)
  if (g.ids.length < 3) throw new Error('Give three groups here.')
  const [name, want, w] = ASKS[ask]
  const m = motion({ id: 'inclusion-exactly', eyebrow: 'Inclusion–exclusion', title: `In ${name}` })
  const v = new Venn(m, Object.fromEntries(g.ids.map((i) => [i, names?.[i] ?? i])))
  const all = v.where((h) => Object.values(h).some(Boolean))
  const goal = all.filter((r) => want(r.length))
  v.shade(goal, 'now')
  v.step(`We want these regions: ${name}`, `${goal.length} of the 7 regions. A count is right when each of them is counted once and the others not at all.`)
  const what = [`groups, ${g.s[0]}`, `pairs, ${g.s[1]}`, `middle, ${g.s[2]}`]
  const times = Object.fromEntries(all.map((r) => [r, 0]))
  let total = 0
  const c = (k: number, i: number) => [[1, 0, 0], [2, 1, 0], [3, 3, 1]][k - 1][i]
  w.forEach((x, i) => {
    if (!x) return
    total += x * g.s[i]
    all.forEach((r) => (times[r] += x * c(r.length, i)))
    const right = (r: string) => times[r] === (want(r.length) ? 1 : 0)
    v.clear()
    all.forEach((r) => v.text(r, `×${String(times[r]).replace('-', '−')}`))
    v.shade(all.filter((r) => !right(r)), 'bad').shade(all.filter((r) => right(r) && want(r.length)), 'ok')
    const wrong = all.filter((r) => !right(r))
    v.step(`${x < 0 ? '−' : '+'}${Math.abs(x) === 1 ? '' : ` ${Math.abs(x)} ×`} the ${what[i]}: total ${total}`.replace('  ', ' '), wrong.length ? `Still wrong: ${wrong.length === 1 ? 'the middle' : wrong.some((r) => r.length === 2) ? 'the regions with two or three groups' : 'the middle'}. The marks say how often a region is counted.` : `Now the wanted regions are counted once and the others not at all. The answer is ${total}.`)
  })
  return v.done()
}

/** The largest and the smallest overlap: groups as bars over ten people, slid together and apart. */
export function overlap(sizes: number[], n = 10) {
  const names = ['A', 'B', 'C'].slice(0, sizes.length)
  const m = motion({ id: 'inclusion-overlap', eyebrow: 'Inclusion–exclusion', title: 'How much must two groups share?' })
  const t = m.timeline('t', { title: `${n} people, one unit each`, lanes: [...names, 'all'] })
  const bars = sizes.map((s, i) => t.bar(String(s), 0, s, { lane: i }))
  t.bar(`${n} people`, 0, n, { lane: sizes.length, id: 'everyone', tone: 'muted' })
  const least = Math.min(...sizes)
  const big = t.bar(`shared ${least}`, 0, least, { lane: sizes.length + 1, id: 'shared', tone: 'done' })
  t.s.lanes!.push('shared')
  m.step(`At most ${least} are shared`, `Put the bars over each other. The overlap cannot be larger than the smallest group, ${least}.`)
  const missing = sizes.map((s) => n - s)
  const lost = missing.reduce((a, b) => a + b, 0)
  let at = 0
  sizes.forEach((s, i) => {
    // Its missing people stand where nobody else is missing yet, as long as there is room.
    const from = Math.min(at, n - missing[i])
    if (from === 0) t.s.spans![bars[i]] = { lane: i, start: missing[i], end: n }
    else {
      t.s.spans![bars[i]] = { lane: i, start: 0, end: from }
      if (from + missing[i] < n) t.bar('', from + missing[i], n, { lane: i })
      m.block(bars[i]).fields[0].value = String(s)
    }
    at = from + missing[i]
  })
  const low = Math.max(0, n - lost)
  if (low) t.s.spans![big] = { lane: sizes.length + 1, start: n - low, end: n }
  else m.removeBlock(big)
  if (low) m.block(big).fields[0].value = `shared ${low}`
  m.step(`At least ${low} ${low === 1 ? 'is' : 'are'} shared`, `Now let different people be the missing ones: ${missing.join(' + ')} = ${lost} people miss something. ${lost < n ? `The other ${n} − ${lost} = ${low} are in every group, however you arrange it.` : 'That can be everyone, so the overlap may be empty.'}`)
  m.calm()
  m.step(`Between ${low} and ${least}`, `Smallest: ${sizes.join(' + ')} − ${sizes.length > 2 ? `${sizes.length - 1} × ` : ''}${n} = ${sizes.reduce((a, b) => a + b, 0) - (sizes.length - 1) * n}${lost > n ? ', which is below 0, so 0' : ''}. Largest: the smallest group.`, { result: `${low} to ${least}` })
  return m.done()
}
