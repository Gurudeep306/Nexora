/* Nexora Motion, discrete: the figures of lesson 8.4, balls into boxes. */
import { view, type Views } from '../../compiler/view.ts'
import { motion } from '../../record.ts'
import { cells, sheet, Wall, whole } from './kit.ts'
import { big, choose, every, fact, groupings, many, partitions, product, range, shares, stirling, sum, sup, times } from './math.ts'

const BALL = '●'
export interface Bound { min: number; max?: number }
export function readBounds(text: string): Bound[] {
  const v = text.trim().split(/[\s,]+/).filter(Boolean).map((t) => {
    const x = /^(\d)(\+|-(\d))?$/.exec(t)
    if (!x || (x[3] && +x[3] < +x[1])) throw new Error('For each box write 0+ (anything), 2+ (at least 2) or 0-3 (at most 3).')
    return x[3] ? { min: +x[1], max: +x[3] } : { min: +x[1], ...(x[2] ? {} : { max: +x[1] }) }
  })
  if (v.length < 2 || v.length > 4) throw new Error('Write 2 to 4 boxes.')
  if (v.filter((b) => b.max !== undefined).length > 1) throw new Error('This figure takes one box with an upper limit.')
  return v
}
/** Ways to share n alike balls when every box has its bounds. */
export const bounded = (n: number, b: Bound[]) => {
  const free = (r: number) => (r < 0 ? 0 : choose(r + b.length - 1, b.length - 1))
  const r = n - sum(b.map((x) => x.min))
  const cap = b.find((x) => x.max !== undefined)
  return free(r) - (cap ? free(r - (cap.max! - cap.min + 1)) : 0)
}
/** How many multisets over n things have these repeat counts, such as 2 + 1 + 1. */
export const patternWays = (n: number, shape: number[]) => choose(n, shape.length) * (fact(shape.length) / product([...new Set(shape)].map((x) => fact(shape.filter((y) => y === x).length))))

export const boxes: Views = {
  /** Bars slide between stars: each place of the bars is one way to share. */
  bars: view<{ tries: string[]; names?: string[]; what?: string }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own shares, such as 2 0 3', tries: d.tries, max: 9 }],
    make(d, { s }) {
      const v = whole(s, 'Write a number of balls for each box, such as 2 0 3.')
      const [n, k] = [sum(v), v.length]
      if (k < 2 || k > 4 || n < 1 || n > 7) throw new Error('Use 2 to 4 boxes and 1 to 7 balls in all.')
      const names = d.names?.length === k ? d.names : range(k, 1).map((i) => `box ${i}`)
      const m = motion({ id: 'boxes-bars', eyebrow: 'Alike balls', title: 'Stars and bars' })
      const a = cells(m, 'a', [...Array(n).fill(BALL), ...Array(k - 1).fill('|')])
      m.step(`${many(n, 'ball')} and ${many(k - 1, 'bar')}`, `The balls are all alike. ${k} boxes in a row need only ${many(k - 1, 'wall')} between them.`)
      const t = sheet(m, 't', names, [], 60)
      const place = (w: number[]) => {
        // Bars are the blocks that show "|"; put them behind the right number of balls.
        const ids = a.s.order!.map(String)
        const balls = ids.filter((id) => m.block(id).fields[0].value === BALL)
        const bars = ids.filter((id) => m.block(id).fields[0].value === '|')
        let b = 0
        a.s.order = w.flatMap((x, i) => [...balls.slice(b, (b += x)), ...(i < k - 1 ? [bars[i]] : [])])
        a.s.order.forEach((id) => m.mark(id!, bars.includes(id!) ? 'focus' : null))
      }
      place(v)
      const r = t.add(v)
      m.step(`The bars say ${v.join(', ')}`, v.includes(0) ? 'Two bars side by side, or a bar at an end, make an empty box. That is allowed.' : 'What stands between two bars lies in one box.')
      const next = [...v.slice(1), v[0]].join() === v.join() ? [n, ...Array(k - 1).fill(0)] : [...v.slice(1), v[0]]
      place(next)
      next.forEach((x, i) => t.set(r, i, x))
      m.step(`Move the bars: ${next.join(', ')}`, 'Every row of balls and bars is one way to share, and every way to share is one row.')
      m.calm(false)
      const all = shares(n, k)
      const C = choose(n + k - 1, k - 1)
      if (all.length <= 21) new Wall(m, 'l', all.map((x) => x.join(' ')), 'all shares')
      m.step(`C(${n + k - 1}, ${k - 1}) = ${C} ${d.what ?? 'ways'}`, `${n} balls and ${many(k - 1, 'bar')} fill ${n + k - 1} places. Choose the places of the bars.`)
      return m.done()
    },
  }),

  /** What must be there is placed first, then the rest is shared. */
  bounds: view<{ n: number; tries: string[]; most?: number }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Balls', min: 2, max: d.most ?? 12, value: d.n },
      { kind: 'text', key: 'b', label: 'Boxes: 0+ any, 2+ at least 2, 0-3 at most 3', tries: d.tries, max: 15 },
    ],
    make(_, i) {
      const n = +i.n
      const b = readBounds(i.b)
      const k = b.length
      const cap = b.findIndex((x) => x.max !== undefined)
      const need = sum(b.map((x) => x.min))
      const m = motion({ id: 'boxes-bounds', eyebrow: 'Alike balls', title: 'First what must be there' })
      const t = sheet(m, 't', ['box', 'rule', 'placed'])
      const ids = b.map((x, j) => t.add([j + 1, x.max === undefined ? (x.min ? `at least ${x.min}` : 'any') : x.min ? `${x.min} to ${x.max}` : `at most ${x.max}`, '·']))
      const r = n - need
      const bars = `C(${r} + ${k - 1}, ${k - 1})`
      m.step(`${n} balls, ${k} boxes with rules`, 'Do not search. Satisfy the rules first, then share freely.')
      b.forEach((x, j) => {
        t.set(ids[j], 2, BALL.repeat(x.min) || '0')
        if (x.min) t.mark(ids[j], 'focus', 2)
      })
      m.set({ left: Math.max(r, 0) })
      m.step(need ? `Place ${need} at once: ${r < 0 ? 'too many' : `${r} left`}` : 'Nothing must be placed', r < 0 ? `The boxes ask for ${need} balls and there are ${n}. So there is no way: 0.` : need ? 'These balls have no choice, so this gives no factor.' : `All ${n} balls are free.`)
      m.calm()
      if (r < 0) return m.done()
      const free = choose(r + k - 1, k - 1)
      const row = cells(m, 'a', [...Array(r).fill(BALL), ...Array(k - 1).fill('|')], 'the rest')
      range(k - 1).forEach((j) => row.mark(r + j, 'focus'))
      m.step(`${bars} = ${free}`, `${many(r, 'ball')} and ${many(k - 1, 'bar')}, with no rule${cap < 0 ? ' left' : ' yet for the upper limit'}.`)
      m.calm()
      if (cap < 0) {
        m.step(`${many(free, 'way')}`, `The same as sharing ${many(r, 'ball')} freely among ${k} boxes.`)
        return m.done()
      }
      const over = b[cap].max! - b[cap].min + 1
      const q = r - over
      const bad = q < 0 ? 0 : choose(q + k - 1, k - 1)
      t.mark(ids[cap], 'error', 1)
      m.step(`Too many in box ${cap + 1}: ${bad}`, q < 0 ? `It would need ${over} of the ${r} balls that are left, so it cannot happen.` : `Count the opposite: give it ${over} more at once. Then ${q} ${q === 1 ? 'is' : 'are'} left: C(${q} + ${k - 1}, ${k - 1}) = ${bad}.`)
      m.calm()
      m.step(`${free} − ${bad} = ${free - bad}`, '“At most” is everything minus “at least one more than that”.')
      return m.done()
    },
  }),

  /** Ones in a row; cuts go into different gaps. */
  cuts: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own sum, such as 1 3 2', tries: d.tries, max: 9 }],
    make(_, { s }) {
      const v = whole(s, 'Write the parts of a sum, such as 1 3 2.')
      const [n, k] = [sum(v), v.length]
      if (v.includes(0)) throw new Error('Every part must be at least 1.')
      if (k < 2 || k > 4 || n > 8) throw new Error('Use 2 to 4 parts with a sum of at most 8.')
      const m = motion({ id: 'boxes-cuts', eyebrow: 'Sums', title: 'Cut a row of ones' })
      const a = cells(m, 'a', range(2 * n - 1).map((i) => (i % 2 ? '·' : '1')))
      m.step(`${n} ones, ${many(n - 1, 'gap')}`, `A sum of positive parts is the row of ones, cut into pieces.`)
      const cut = (w: number[]) => {
        let at = 0
        const on = w.slice(0, -1).map((x) => (at += x))
        range(n - 1, 1).forEach((g) => a.set(2 * g - 1, on.includes(g) ? '|' : '·').mark(2 * g - 1, on.includes(g) ? 'focus' : null))
      }
      cut(v)
      m.step(`${n} = ${v.join(' + ')}`, `${many(k - 1, 'cut')} in ${k === 2 ? 'one gap' : `${k - 1} different gaps`}. Two cuts in one gap would leave an empty part.`)
      const back = [...v].reverse()
      if (back.join() !== v.join()) {
        cut(back)
        m.step(`${n} = ${back.join(' + ')}`, 'Other gaps, another sum. The order of the parts counts here.')
      }
      const all = shares(n - k, k).map((x) => x.map((y) => y + 1))
      m.calm(false)
      if (all.length <= 21) new Wall(m, 'l', all.map((x) => x.join('+')), 'all of them')
      m.step(`C(${n - 1}, ${k - 1}) = ${all.length}`, `Choose ${k - 1} of the ${n - 1} gaps.`)
      return m.done()
    },
  }),

  /** Partitions drawn as rows that never grow. */
  shapes: view<{ n: number; k: number }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Balls', min: 2, max: 7, value: d.n },
      { kind: 'number', key: 'k', label: 'Boxes', min: 1, max: 4, value: d.k },
    ],
    make(_, i) {
      const [n, k] = [+i.n, +i.k]
      const all = partitions(n, k)
      const m = motion({ id: 'boxes-shapes', eyebrow: 'Alike balls, alike boxes', title: 'Rows that never grow' })
      const g = m.grid('g', range(k).map(() => range(n).map(() => '')))
      g.s.dense = true
      const l = new Wall(m, 'l', [], 'found')
      all.forEach((p, j) => {
        range(k).forEach((r) => range(n).forEach((c) => g.set(r, c, c < (p[r] ?? 0) ? BALL : '')))
        l.add(p.join('+'))
        m.calm()
        l.mark(j, 'active')
        m.step(`${p.join(' + ')}`, j === 0 ? 'Each row is one box. The boxes have no names, so put the fullest one first.' : j === all.length - 1 ? 'The most even sharing comes last.' : 'Take from the longest row that can give, and keep every row at most as long as the one before it.')
      })
      m.calm()
      m.step(`${many(all.length, 'way')} for ${n} balls in at most ${k} boxes`, `By number of boxes used: ${range(k, 1).map((x) => all.filter((p) => p.length === x).length).join(' + ')}. Empty boxes are allowed. There is no short formula, so list them in this order.`)
      return m.done()
    },
  }),

  /** The same dots read by rows and by columns. */
  turn: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 's', label: 'Your own sum, such as 4 2 1', tries: d.tries, max: 11 }],
    make(_, { s }) {
      const v = whole(s, 'Write the parts of a sum, such as 4 2 1.').sort((a, b) => b - a)
      if (v.includes(0) || v.length > 6 || v[0] > 6) throw new Error('Use at most 6 parts, each from 1 to 6.')
      const N = Math.max(v.length, v[0])
      const w = range(v[0]).map((c) => v.filter((x) => x > c).length)
      const m = motion({ id: 'boxes-turn', eyebrow: 'Partitions', title: 'Read the columns' })
      const draw = (p: number[]) => range(N).map((r) => range(N).map((c) => (c < (p[r] ?? 0) ? BALL : '')))
      const g = m.grid('g', draw(v))
      g.s.dense = true
      m.step(`Rows: ${v.join(' + ')}`, `${many(v.length, 'part')}, and the largest is ${v[0]}.`)
      range(v.length).forEach((r) => g.mark(r, 0, 'focus'))
      m.step(`Columns: ${w.join(' + ')}`, `The first column has ${v.length} dots, one for each row. The same ${sum(v)} dots, read the other way.`)
      m.calm()
      draw(w).forEach((row, r) => row.forEach((x, c) => g.set(r, c, x)))
      m.step(`${w.join(' + ')}: the largest part is ${w[0]}`, 'Number of parts and largest part trade places. So “at most k parts” and “no part over k” have equally many sums.')
      return m.done()
    },
  }),

  /** Named things in groups without names: the last thing is alone, or joins a group. */
  groups: view<{ n: number; k: number }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Things', min: 2, max: 5, value: d.n },
      { kind: 'number', key: 'k', label: 'Groups', min: 1, max: 4, value: d.k },
    ],
    make(_, i) {
      const [n, k] = [+i.n, +i.k]
      if (k > n) throw new Error('There cannot be more groups than things, since no group is empty.')
      const names = [...'abcde'].slice(0, n)
      const all = groupings(names, k)
      const last = names[n - 1]
      const alone = all.filter((g) => g.includes(last))
      const joined = all.filter((g) => !g.includes(last))
      const m = motion({ id: 'boxes-groups', eyebrow: 'Groups', title: 'Where does the last one go?' })
      const text = (g: string[]) => g.join('|')
      m.set({ things: names.join(', '), groups: k })
      const a = new Wall(m, 'a', alone.map(text), `${last} alone`)
      a.mark(range(alone.length), 'focus')
      m.step(`${last} alone: S(${n - 1}, ${k - 1}) = ${alone.length}`, `The other ${n - 1} make the remaining ${many(k - 1, 'group')}.`)
      m.calm()
      const b = new Wall(m, 'b', joined.map(text), `${last} joins a group`)
      b.mark(range(joined.length), 'focus')
      m.step(`${last} joins: ${k} × S(${n - 1}, ${k}) = ${k * stirling(n - 1, k)}`, `The other ${n - 1} make ${many(k, 'group')}, and ${last} enters any one of them.`)
      m.calm()
      m.step(`S(${n}, ${k}) = ${alone.length} + ${joined.length} = ${all.length}`, `${n} different things in ${k} groups without names, none empty.`)
      return m.done()
    },
  }),

  /** Forget the names of the balls, or of the boxes, and watch the ways fall together. */
  forget: view<{ n: number; k: number; which: 'balls' | 'boxes' }>({
    controls: (d) => [
      { kind: 'choice', key: 'w', label: 'First forget the names of', options: [['balls', 'the balls'], ['boxes', 'the boxes']], value: d.which },
      { kind: 'number', key: 'n', label: 'Balls', min: 2, max: 4, value: d.n },
    ],
    make(d, { w, n: nn }) {
      const [n, k] = [+nn, d.k]
      const names = [...'abcd'].slice(0, n)
      const rows = every(names.map(() => range(k))).map((f) => range(k).map((b) => names.filter((_, i) => f[i] === b).join('')))
      const m = motion({ id: 'boxes-forget', eyebrow: 'Balls and boxes', title: 'Four questions, four numbers' })
      const a = new Wall(m, 'a', rows.map((r) => r.join('|')))
      const sizes = (s: string) => s.split('|')
      const order = (s: string) => sizes(s).sort((x, y) => y.length - x.length || (x < y ? -1 : 1)).join('|')
      m.step(`Names on both: ${k}${sup(n)} = ${rows.length}`, `Balls ${names.join(', ')} and ${k} boxes with a wall between them. Each ball chooses a box.`)
      const drop = (what: string) => {
        const key = new Map(a.ids.map((id) => {
          const v = a.text(id)
          return [id, what === 'balls' ? sizes(v).map((x) => BALL.repeat(x.length)).join('|') : order(v)]
        }))
        a.gather(key)
        for (const [id, v] of key) m.block(id).fields[0].value = v
        m.step(what === 'balls' ? 'Take the names off the balls' : 'Take the names off the boxes', what === 'balls' ? 'Only how many lie in each box can still be seen. Equal cells stand together.' : 'It no longer matters which box is first, so write the fuller one first. Equal cells stand together.')
        a.fold()
      }
      const four = { both: rows.length, balls: choose(n + k - 1, k - 1), boxes: sum(range(k, 1).map((x) => stirling(n, x))), none: partitions(n, k).length }
      const say = { balls: `Alike balls, named boxes: C(${n + k - 1}, ${k - 1}) = ${four.balls}`, boxes: `Named balls, alike boxes: ${four.boxes}` }
      drop(w)
      m.step(say[w as 'balls' | 'boxes'], w === 'balls' ? `Stars and bars: ${n} balls, ${many(k - 1, 'bar')}. The groups were not equally large, so dividing would be wrong.` : `S(${n}, 1) + … + S(${n}, ${k}): the ways to group the balls into at most ${k} groups.`)
      drop(w === 'balls' ? 'boxes' : 'balls')
      m.step(`Alike balls, alike boxes: ${four.none}`, `Only the sizes are left: the sums of ${n} with at most ${k} parts.`)
      return m.done()
    },
  }),

  /** Different balls in different boxes, when some boxes still need one. */
  serve: view<{ n: number; k: number; need: number }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Free balls', min: 1, max: 6, value: d.n },
      { kind: 'number', key: 'k', label: 'Boxes', min: 2, max: 4, value: d.k },
      { kind: 'number', key: 'q', label: 'Boxes still empty', min: 1, max: 3, value: d.need },
    ],
    make(_, i) {
      const [n, k] = [+i.n, +i.k]
      const q = Math.min(+i.q, k)
      const m = motion({ id: 'boxes-serve', eyebrow: 'Different balls and boxes', title: 'What is still missing?' })
      const t = sheet(m, 't', ['missed', 'ways'])
      const empty = range(q, 1).map((x) => `box ${x}`)
      const add = (s: string, base: number, c: number, sign: string) => t.add([s, `${sign} ${c > 1 ? `${c} × ` : ''}${base}${sup(n)} = ${c * base ** n}`])
      let id = add('none', k, 1, '+')
      t.mark(id, 'active')
      m.step(`${many(n, 'free ball')}: ${k}${sup(n)} = ${k ** n}`, `Every free ball chooses among all ${k} boxes. ${q === k ? 'All boxes are' : `${empty.join(', ')} ${q === 1 ? 'is' : 'are'}`} still empty, so some of these ways are bad.`)
      let total = k ** n
      range(q, 1).forEach((j) => {
        m.calm()
        const c = choose(q, j)
        const base = k - j
        const sign = j % 2 ? '−' : '+'
        id = add(`${j} box${j > 1 ? 'es' : ''}`, base, c, sign)
        t.mark(id, 'active')
        total += (j % 2 ? -1 : 1) * c * base ** n
        m.step(`${sign} ${c > 1 ? `${c} × ` : ''}${base}${sup(n)} = ${c * base ** n}`, j === 1 ? `${q === 1 ? 'The empty box stays empty' : `One of the ${q} stays empty`}: the balls have only ${many(base, 'box', 'boxes')} to go to.` : j === 2 ? 'Ways that miss two boxes were taken away twice, so give them back once.' : 'All three missed: given back once too often.')
      })
      m.calm()
      m.step(`${many(total, 'way')}`, q === 1 ? 'All minus those that leave the box empty.' : total === 0 ? 'There are not enough balls for the empty boxes.' : 'Take the signs from the table.')
      return m.done()
    },
  }),

  /** One kind after the other: each kind is shared on its own. */
  kinds: view<{ tries: string[]; people: number; names?: string[] }>({
    controls: (d) => [
      { kind: 'text', key: 'c', label: 'Your own counts for each kind', tries: d.tries, max: 11 },
      { kind: 'number', key: 'p', label: 'People', min: 2, max: 4, value: d.people },
    ],
    make(d, { c, p }) {
      const v = whole(c, 'Write how many there are of each kind.')
      const k = +p
      if (v.length > 4 || v.some((x) => x > 30)) throw new Error('Use at most 4 kinds and at most 30 of each.')
      const m = motion({ id: 'boxes-kinds', eyebrow: 'Several kinds', title: 'Kind by kind' })
      const t = sheet(m, 't', ['kind', 'how many', 'ways'])
      const name = (i: number) => (d.names?.length === v.length ? d.names[i] : `kind ${i + 1}`)
      const ids = v.map((x, i) => t.add([name(i), x, '·']))
      m.step(`${many(v.length, 'kind')}, ${k} people`, 'Things of one kind are alike. How one kind is shared says nothing about the next.')
      const ways = v.map((x) => choose(x + k - 1, k - 1))
      v.forEach((x, i) => {
        m.calm()
        t.set(ids[i], 2, ways[i]).mark(ids[i], 'active')
        m.step(`${name(i)}: C(${x + k - 1}, ${k - 1}) = ${ways[i]}`, k === 2 ? `The first person gets 0 to ${x}, the other one the rest: ${x + 1} ways.` : `${x} alike things and ${k - 1} bars.`)
      })
      m.calm()
      m.step(`${v.length > 1 ? `${times(ways)} = ` : ''}${big(product(ways))}`, `Multiply, never add the kinds first: ${sum(v)} alike things would give only ${big(choose(sum(v) + k - 1, k - 1))}.`)
      return m.done()
    },
  }),

  /** Which repeat counts are allowed, and how many multisets have them. */
  patterns: view<{ n: number; size: number; ask: 'two' | 'all' }>({
    controls: (d) => [
      { kind: 'number', key: 'n', label: 'Different elements', min: 2, max: 7, value: d.n },
      { kind: 'number', key: 's', label: 'Size', min: 2, max: 5, value: d.size },
      { kind: 'choice', key: 'a', label: 'Count those where', options: [['two', 'some element is there exactly twice'], ['all', 'anything goes']], value: d.ask },
    ],
    make(_, i) {
      const [n, s] = [+i.n, +i.s]
      const two = i.a === 'two'
      const all = partitions(s, s)
      const good = all.filter((p) => !two || p.includes(2))
      const m = motion({ id: 'boxes-patterns', eyebrow: 'Multisets', title: 'Sort by repeat counts' })
      const l = new Wall(m, 'l', all.map((p) => p.join('+')), 'repeat counts')
      m.step(`Size ${s}: ${many(all.length, 'pattern')}`, `2+1+1 means: one element twice, two others once.`)
      all.forEach((p, j) => l.mark(j, good.includes(p) ? 'focus' : 'muted'))
      m.step(two ? `${many(good.length, 'pattern')} with a 2` : 'All of them are asked for', two ? 'Exactly twice means a part equal to 2. A part 3 is not enough.' : 'So the total must agree with stars and bars.')
      const t = sheet(m, 't', ['pattern', 'ways'])
      good.forEach((p) => {
        m.calm()
        const same = [...new Set(p)].map((x) => p.filter((y) => y === x).length)
        const ways = patternWays(n, p)
        t.mark(t.add([p.join('+'), ways]), 'active')
        const steps = [...new Set(p)].map((_, j) => `C(${n - sum(same.slice(0, j))}, ${same[j]})`)
        m.step(`${p.join('+')}: ${steps.join(' × ')} = ${ways}`, `Choose who is there ${[...new Set(p)].map((x) => (x === 1 ? 'once' : x === 2 ? 'twice' : `${x} times`)).join(', then ')}. Those with equal counts are chosen together.`)
      })
      m.calm()
      const T = sum(good.map((p) => patternWays(n, p)))
      m.step(`Together ${T}`, two ? 'Different patterns never overlap, so add.' : `The same as C(${n + s - 1}, ${s}) = ${choose(n + s - 1, s)}.`)
      return m.done()
    },
  }),
}
