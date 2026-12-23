/* Nexora Motion, discrete, chapter 9: onto functions and arrangements with nobody in place. */
import type { Motion } from '../../record.ts'
import { motion } from '../../record.ts'
import { choose, factorial, list, plural, range, sum, sup } from './text.ts'

/** Words in a grid; cell(i) is the block of the i-th word. */
function wall(m: Motion, words: string[], title: string) {
  const cols = words[0].length > 3 ? 4 : 5
  const rows = Math.ceil(words.length / cols)
  const g = m.grid('w', range(rows).map((r) => range(cols).map((c) => words[r * cols + c] ?? null)), { title })
  g.s.dense = true
  for (let i = words.length; i < rows * cols; i++) {
    const [r, c] = [Math.floor(i / cols), i % cols]
    m.removeBlock(g.at(r, c))
    g.s.cells![r][c] = null
  }
  return (i: number) => g.at(Math.floor(i / cols), i % cols)
}
const words = (n: number, k: number): string[] => (n ? words(n - 1, k).flatMap((w) => [...'abc'].slice(0, k).map((c) => w + c)) : [''])

/** All functions from n inputs to k letters, written as words; those that miss a letter leave. */
export function onto(n: number, k: number) {
  const all = words(n, k)
  if (all.length > 27) throw new Error('That is too long a list to show.')
  const abc = [...'abc'].slice(0, k)
  const m = motion({ id: 'inclusion-onto', eyebrow: 'Onto functions', title: `${n} inputs onto ${k} outputs` })
  const at = wall(m, all, `All ${k}${sup(n)} = ${all.length} functions`)
  m.step(`${all.length} functions, each a word`, `The word ${all[1]} sends the inputs 1 to ${n} to ${[...all[1]].join(', ')}. A function is onto when its word uses all ${k} letters.`)
  const gone = new Set<string>()
  let count = all.length
  for (const c of abc) {
    const miss = all.filter((w) => !w.includes(c))
    all.forEach((w, i) => m.mark(at(i), miss.includes(w) ? 'active' : gone.has(w) ? 'muted' : null))
    const again = miss.filter((w) => gone.has(w))
    miss.forEach((w) => gone.add(w))
    count -= miss.length
    m.set({ count })
    m.step(`Without ${c}: take ${miss.length} off`, `${k - 1}${sup(n)} = ${miss.length} ${miss.length === 1 ? 'word uses' : 'words use'} only the other ${k === 2 ? 'letter' : 'letters'}.${again.length ? ` ${list(again)} ${again.length === 1 ? 'was' : 'were'} taken off before.` : ''}`)
  }
  if (k > 2) {
    const twice = all.filter((w) => new Set(w).size === 1)
    all.forEach((w, i) => m.mark(at(i), twice.includes(w) ? 'focus' : gone.has(w) ? 'muted' : null))
    count += twice.length
    m.set({ count })
    m.step(`Missing two letters: give ${twice.length} back`, `${list(twice)} miss two letters, so they were taken off twice. Add each back once.`)
  }
  all.forEach((w, i) => m.mark(at(i), gone.has(w) ? 'muted' : 'done'))
  m.step(`${count} onto functions`, `${all.length} − ${choose(k, 1)} × ${k - 1}${sup(n)}${k > 2 ? ` + ${choose(k, 2)} × 1` : ''} = ${count}. The list and the formula agree.`)
  return m.done()
}

/** The signed sum for any sizes. */
export function ontoSum(n: number, k: number) {
  const m = motion({ id: 'inclusion-onto-sum', eyebrow: 'Onto functions', title: `${n} inputs onto ${k} outputs` })
  const t = m.table('t', ['missed', 'choices', 'each'], [])
  t.s.tight = true
  let total = 0
  range(k).forEach((j) => {
    const [c, e] = [choose(k, j), (k - j) ** n]
    total += (j % 2 ? -1 : 1) * c * e
    m.calm()
    t.mark(t.add([j, `${j % 2 ? '−' : '+'} ${c}`, `${k - j}${sup(n)} = ${e}`]), 'active')
    m.set({ total })
    m.step(j ? `${j} chosen ${j === 1 ? 'output is' : 'outputs are'} missed: ${j % 2 ? '−' : '+'} ${c * e}` : `All functions: ${e}`, j ? `Choose the ${j}: C(${k}, ${j}) = ${c}. Then every input has ${k - j} ${k - j === 1 ? 'choice' : 'choices'} left. The sign ${j % 2 ? 'takes them off' : 'gives back what was taken off too often'}.` : `Each of the ${n} inputs has ${k} choices: ${k}${sup(n)} = ${e}.`)
  })
  m.calm()
  m.step(total ? `${total} onto functions` : 'No onto function', total ? `The signs go + − + −. Stop at ${k - 1} missed: a function cannot miss all ${k} outputs.` : `${n} inputs cannot cover ${k} outputs, and the sum knows it: it is 0.`)
  return m.done()
}

/** Groups first, names later: S(n, k) row by row, then k! ways to name the groups. */
export function stirling(n: number, k: number) {
  if (k > n) throw new Error('There are not enough inputs: k must be at most n.')
  const m = motion({ id: 'inclusion-stirling', eyebrow: 'Onto functions', title: `Split ${n} into ${k} groups, then name them` })
  const g = m.grid('g', range(n).map(() => range(n).map(() => null as number | null)), { title: 'S(n, k): n things, k groups', rowHeads: range(n, 1).map(String), colHeads: range(n, 1).map(String) })
  g.s.dense = true
  const S: number[][] = [[1]]
  g.set(0, 0, 1).mark(0, 0, 'active')
  m.step('One thing, one group', 'S(n, k) counts the ways to split n things into k groups that have no names and are not empty.')
  for (let i = 1; i < n; i++) {
    S[i] = range(i + 1).map((j) => (S[i - 1][j - 1] ?? 0) + (j + 1) * (S[i - 1][j] ?? 0))
    m.calm()
    S[i].forEach((x, j) => g.set(i, j, x).mark(i, j, 'active'))
    const j = Math.min(k - 1, i)
    m.step(`Thing number ${i + 1} arrives`, `It opens a new group, or joins one of the k groups: S(${i + 1}, ${j + 1}) = ${S[i - 1][j - 1] ?? 0} + ${j + 1} × ${S[i - 1][j] ?? 0} = ${S[i][j]}.`)
  }
  m.calm()
  g.mark(n - 1, k - 1, 'done')
  const x = S[n - 1][k - 1]
  m.step(`${x} × ${k}! = ${x * factorial(k)} onto functions`, `S(${n}, ${k}) = ${x} splits. The ${plural(k, 'group')} can be given to the ${plural(k, 'output')} in ${k}! = ${factorial(k)} ways.`)
  return m.done()
}

export const derangements = (n: number): number => (n < 2 ? 1 - n : (n - 1) * (derangements(n - 1) + derangements(n - 2)))
/** A board with a closed diagonal: where the first one goes, and what is left. */
export function nobody(n: number) {
  const who = [...'ABCDEF'].slice(0, n)
  const m = motion({ id: 'inclusion-nobody', eyebrow: 'Derangements', title: `${n} people, nobody in their own place` })
  const g = m.grid('g', who.map((_, r) => who.map((_, c) => (r === c ? '×' : null))), { title: 'Who sits where', rowHeads: who, colHeads: who.map((x) => x.toLowerCase()) })
  g.s.dense = true
  const cross = () => who.forEach((_, r) => who.forEach((_, c) => g.set(r, c, r === c ? '×' : null).mark(r, c, r === c ? 'muted' : null)))
  cross()
  m.step('The diagonal is closed', `Place a belongs to A, place b to B, and so on. Everyone needs a place, and no one may take their own.`)
  g.set(0, 1, '●').mark(0, 1, 'active')
  m.step(`A has ${n - 1} choices`, `They are all alike, so look at one: A takes place b. We count what follows and multiply by ${n - 1}.`)
  g.set(1, 0, '●').mark(1, 0, 'active').mark(0, 1, 'done')
  for (let r = 2; r < n; r++) for (let c = 2; c < n; c++) if (r !== c) g.mark(r, c, 'focus')
  m.step(`B takes place a: D(${n - 2}) ways`, `A and B have swapped. The other ${n - 2} have exactly their own places left: the same problem for ${n - 2}, D(${n - 2}) = ${derangements(n - 2)}.`)
  cross()
  g.set(0, 1, '●').mark(0, 1, 'done').set(1, 0, '×').mark(1, 0, 'active')
  for (let r = 1; r < n; r++) for (let c = 0; c < n; c++) if (c !== 1 && !(r === c) && !(r === 1 && c === 0)) g.mark(r, c, 'focus')
  m.step(`B does not take a: D(${n - 1}) ways`, `Now place a is closed for B, as if it were B's own. So ${n - 1} people have one closed place each: D(${n - 1}) = ${derangements(n - 1)}.`)
  cross()
  const d = m.grid('d', [range(n + 1).map(() => null as number | null)], { title: 'D(n)', colHeads: range(n + 1).map(String) })
  d.s.dense = true
  range(n + 1).forEach((i) => d.set(0, i, derangements(i)))
  d.mark(0, n, 'done').mark(0, n - 1, 'active').mark(0, n - 2, 'active')
  m.step(`D(${n}) = ${n - 1} × (${derangements(n - 1)} + ${derangements(n - 2)}) = ${derangements(n)}`, `D(n) = (n − 1) × (D(n − 1) + D(n − 2)), from D(0) = 1 and D(1) = 0. Learn the row 1, 0, 1, 2, 9, 44.`)
  return m.done()
}

const perms = (xs: number[]): number[][] => (xs.length ? xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])) : [[]])
/** Every arrangement of 1 to n, sorted by how many stand in their own place. */
export function fixed(n: number) {
  const all = perms(range(n, 1))
  const inPlace = all.map((p) => p.filter((x, i) => x === i + 1).length)
  const m = motion({ id: 'inclusion-fixed', eyebrow: 'Derangements', title: 'How many are in their own place?' })
  const at = wall(m, all.map((p) => p.join('')), `All ${n}! = ${all.length} arrangements`)
  m.step(`${all.length} arrangements of 1 to ${n}`, `A number is in its own place when it stands at the position of its own value. ${range(n, 1).join('')} has all ${n} in place.`)
  const tally: number[] = []
  for (const k of range(n + 1).filter((x) => x !== n - 1)) {
    const c = inPlace.filter((x) => x === k).length
    tally.push(c)
    all.forEach((_, i) => m.mark(at(i), inPlace[i] === k ? 'active' : inPlace[i] < k ? 'muted' : null))
    m.step(`Exactly ${k} in place: ${c}`, k ? (k === n ? 'Only the ordered one.' : `Choose the ${k}: C(${n}, ${k}) = ${choose(n, k)}. The other ${n - k} must all be wrong: D(${n - k}) = ${derangements(n - k)}. Product ${c}.`) : `These are the derangements: D(${n}) = ${c}.`)
  }
  m.calm()
  m.step(`${tally.join(' + ')} = ${sum(tally)}`, `Exactly ${n - 1} in place is impossible: the last number would have only its own place left. Together the classes give all ${n}! arrangements.`)
  return m.done()
}

/** A word whose equal letters stand in closed places: place the repeated letter first, then count the rest. */
export function closedWord(text: string) {
  const w = text.toUpperCase()
  if (!/^[A-Z]{3,5}$/.test(w)) throw new Error('Write a word of 3 to 5 letters.')
  const letters = [...new Set(w)]
  const times = (c: string) => [...w].filter((x) => x === c).length
  const big = letters.reduce((a, b) => (times(b) > times(a) ? b : a))
  const own = range(w.length).filter((i) => w[i] === big)
  const open = range(w.length).filter((i) => w[i] !== big)
  const pick = (xs: number[], k: number): number[][] => (k ? xs.flatMap((x, i) => pick(xs.slice(i + 1), k - 1).map((p) => [x, ...p])) : [[]])
  const ways = pick(open, own.length)
  const rest = [...w].filter((c) => c !== big)
  const fills = (spots: number[], left: string[]): string[] =>
    spots.length ? [...new Set(left)].filter((c) => c !== w[spots[0]]).flatMap((c) => fills(spots.slice(1), left.filter((_, i) => i !== left.indexOf(c))).map((r) => c + r)) : ['']
  const m = motion({ id: 'inclusion-word', eyebrow: 'Derangements', title: `${w}: every letter moves away` })
  const g = m.grid('g', [[...w], [...w].map((): string | null => null)], { rowHeads: ['before', 'after'], title: 'No letter below itself' })
  g.s.dense = true
  own.forEach((i) => g.mark(0, i, 'active'))
  m.step(`Place the ${big}${own.length > 1 ? "'s" : ''} first`, `${big} stands ${own.length > 1 ? `${own.length} times, so ${own.length} places are` : 'once, so one place is'} closed for it. It must go to ${own.length} of the other ${open.length} places: C(${open.length}, ${own.length}) = ${ways.length}.`)
  let total = 0
  for (const p of ways) {
    m.calm()
    const spots = range(w.length).filter((i) => !p.includes(i))
    range(w.length).forEach((i) => g.set(1, i, p.includes(i) ? big : null))
    p.forEach((i) => g.mark(1, i, 'active'))
    const f = fills(spots, rest)
    total += f.length
    m.set({ total })
    m.step(`${big} at ${list(p.map((i) => i + 1))}: ${plural(f.length, 'way')}`, f.length ? `The rest can be ${f.length > 5 ? `filled in ${f.length} ways` : list(f.map((x) => x), 'or')}, read over the open places. Each letter avoids its own places.` : 'The other letters cannot all avoid their own places here.')
  }
  m.calm()
  m.step(total ? `${total} in all` : 'It cannot be done', ways.length ? `Add the ${plural(ways.length, 'case')}. The equal letters are never told apart, so nothing is divided at the end.` : `${big} needs ${own.length} places and only ${open.length} are open.`, { result: String(total) })
  return m.done()
}
