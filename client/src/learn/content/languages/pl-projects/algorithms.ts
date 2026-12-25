import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * The heart of each project, two pictures a project: the list of expenses and
 * its sums; words made clean, then counted; a walk on a map, then the same map
 * with a door and a lamp. The programs beside them are in in/<language>.ts.
 */

const list = (v: unknown, d: number[], most: number) => {
  const a = Array.isArray(v) ? v.filter((x) => typeof x === 'number' && Number.isFinite(x)).map(Math.trunc) : []
  return (a.length ? a : d).slice(0, most)
}
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

/* ───────────── The list is kept, the total is worked out ───────────── */

export const ledger: Algorithm = {
  id: 'pl-proj-ledger',
  title: 'Keep the list, work out the rest',
  blurb: 'Amounts go into a list. 0 takes the newest one back.',
  legend: { active: 'being read', pick: 'just kept', removed: 'refused' },
  inputs: [{ name: 'amounts', label: 'Amounts (0 takes one back)', type: 'array', default: '120, 40, 0, -5, 60', maxLen: 6, min: -99, max: 999 }],
  random: () => ({ amounts: [rint(5, 90), rint(5, 90), rint(0, 1) ? 0 : rint(5, 90), rint(0, 1) ? -rint(1, 9) : rint(5, 90), 0, rint(5, 90)].join(', ') }),
  code: {},
  run: (inp: Inputs) => {
    const amounts = list(inp.amounts, [120, 40, 0, -5, 60], 6)
    return trace((t) => {
      const I = t.array('in', amounts, { label: 'input', inline: true })
      const K = t.array('kept', [], { label: 'expenses', capacity: 6, index: false })
      const kept: number[] = []
      t.step('start', 'An empty list. Every line of input will change it, or not.')
      amounts.forEach((n, i) => {
        I.clear().role(i, 'active')
        K.clear()
        if (n === 0) {
          const back = kept.pop()
          if (back !== undefined) K.remove(K.length - 1)
          t.step('undo', back === undefined ? '0, but nothing is left to take back.' : `0 takes back the newest: ${back} is gone.`)
        } else if (n < 1) {
          I.role(i, 'removed')
          t.print('refused')
          t.step('refuse', `${n} is no expense. It is refused, and the list stays as it is.`)
        } else {
          kept.push(n)
          K.push(n)
          K.role(K.length - 1, 'pick')
          t.step('keep', `${n} goes to the end of the list.`)
        }
      })
      I.clear()
      K.clear()
      const positive = amounts.filter((n) => n > 0)
      t.ask({ q: 'What is the total now?', answer: String(sum(kept)), wrong: [String(sum(positive)), String(sum(amounts)), String(kept.length)], why: 'Only what is still in the list counts.' })
      t.print(String(sum(kept)))
      t.step('total', 'The total is worked out from the list, once, at the end.')
    })
  },
}

/* ───────────── From a list to a report ───────────── */

const NAMES = ['bus', 'food', 'bus', 'tea', 'food', 'tea']

export const report: Algorithm = {
  id: 'pl-proj-report',
  title: 'Add up, then put in order',
  blurb: 'Six expenses become three sums, the largest first.',
  legend: { active: 'being added', pick: 'the largest' },
  inputs: [{ name: 'amounts', label: 'Six amounts', type: 'array', default: '40, 120, 20, 30, 60, 30', maxLen: 6, min: 1, max: 999 }],
  random: () => ({ amounts: Array.from({ length: 6 }, () => rint(1, 9) * 10).join(', ') }),
  code: {},
  run: (inp: Inputs) => {
    const amounts = list(inp.amounts, [40, 120, 20, 30, 60, 30], 6)
    return trace((t) => {
      const names = NAMES.slice(0, amounts.length)
      const E = t.grid('list', [names.map(String), [...amounts]], { label: 'expenses', dense: true })
      const order: string[] = []
      const sums = new Map<string, number>()
      const S = t.grid('sums', [0, 1, 2].map(() => ['', '']), { colLabels: ['name', 'sum'], dense: true })
      t.step('start', 'The list of expenses, and an empty table for the sums.')
      amounts.forEach((n, i) => {
        const name = names[i]
        const fresh = !sums.has(name)
        if (fresh) order.push(name)
        sums.set(name, (sums.get(name) ?? 0) + n)
        const at = order.indexOf(name)
        E.clear().role(1, i, 'active')
        S.clear().role(at, 1, 'active')
        S.set(at, 0, name)
        S.set(at, 1, sums.get(name)!)
        t.step('add', fresh ? `${name} is new: it gets a row, with ${n}.` : `${name} has a row already: ${sums.get(name)! - n} + ${n} is ${sums.get(name)}.`)
      })
      E.clear()
      S.clear()
      const ranked = [...order].sort((a, b) => sums.get(b)! - sums.get(a)!)
      t.ask({ q: 'Which category comes first in the report?', answer: ranked[0], wrong: order.filter((x) => x !== ranked[0]), why: 'The largest sum first. Of equal sums, the one that came first.' })
      ranked.forEach((name, i) => {
        S.set(i, 0, name)
        S.set(i, 1, sums.get(name)!)
      })
      S.role(0, 1, 'pick')
      t.step('sort', 'The largest sum moves to the top.')
      S.clear()
      ranked.forEach((name) => t.print(`${name} ${sums.get(name)}`))
      t.step('print', 'Now a loop prints one line for each row.')
    })
  },
}

/* ───────────── When are two words the same? ───────────── */

export const clean: Algorithm = {
  id: 'pl-proj-clean',
  title: 'The, the and the! are one word',
  blurb: 'Each piece of text is made small and loses its marks before it is counted.',
  legend: { active: 'being cleaned', compare: 'known already', pick: 'new word' },
  inputs: [{ name: 'text', label: 'Text (up to 6 words)', type: 'string', default: 'The sea, the SEA!' }],
  random: () => ({ text: ['Big sea. The big SEA!', 'One, two, one', 'So so - SO!', 'To be, or not to'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const text = String(inp.text ?? '').trim() || 'The sea, the SEA!'
    const pieces = text.split(/\s+/).slice(0, 6).map((p) => p.slice(0, 8))
    return trace((t) => {
      const P = t.array('pieces', pieces, { label: 'split at spaces', dense: true, index: false })
      const W = t.array('words', [], { label: 'different words', capacity: 6, dense: true, index: false })
      const seen: string[] = []
      t.step('split', 'The text is cut at its spaces. The marks are still there.')
      pieces.forEach((p, i) => {
        const word = p.toLowerCase().replace(/[^a-z]/g, '')
        P.clear().role(i, 'active')
        W.clear()
        if (i === pieces.length - 1)
          t.ask({ q: `Is "${p}" a new word?`, answer: word !== '' && !seen.includes(word) ? 'Yes' : 'No', wrong: [word !== '' && !seen.includes(word) ? 'No' : 'Yes'] })
        P.set(i, word)
        if (word === '') t.step('empty', `"${p}" has no letter from a to z, so nothing is left to count.`)
        else if (seen.includes(word)) {
          W.role(seen.indexOf(word), 'compare')
          t.step('old', `"${p}" becomes ${word}. That one is known.`)
        } else {
          seen.push(word)
          W.push(word)
          W.role(W.length - 1, 'pick')
          t.step('new', `"${p}" becomes ${word}. A new word.`)
        }
      })
      P.clear()
      W.clear()
      t.print(String(seen.length))
      t.step('print', `${pieces.length} pieces of text, ${seen.length} different ${seen.length === 1 ? 'word' : 'words'}.`)
    })
  },
}

/* ───────────── Every word remembers its lines ───────────── */

export const index: Algorithm = {
  id: 'pl-proj-index',
  title: 'Every word remembers its lines',
  blurb: 'One walk through the text fills the counts and the line numbers together.',
  legend: { active: 'being read', compare: 'changed now' },
  inputs: [{ name: 'text', label: 'Three lines, with / between them', type: 'string', default: 'sea big sea / big / a sea', hint: 'Up to 3 words a line' }],
  random: () => ({ text: Array.from({ length: 3 }, () => Array.from({ length: rint(1, 3) }, () => ['sea', 'big', 'a', 'tea'][rint(0, 3)]).join(' ')).join(' / ') }),
  code: {},
  run: (inp) => {
    const typed = String(inp.text ?? '').toLowerCase().split('/').slice(0, 3).map((l) => l.split(/[^a-z]+/).filter(Boolean).slice(0, 3).map((w) => w.slice(0, 5)))
    const lines = typed.some((l) => l.length) ? typed : [['sea', 'big', 'sea'], ['big'], ['a', 'sea']]
    const all = lines.flat()
    const again = all.findIndex((w, i) => all.indexOf(w) < i) // the first word that comes a second time
    const asked = again > 0 ? again : all.length - 1
    const rows = new Set(all).size
    return trace((t) => {
      const L = t.grid('text', lines.map((l) => [0, 1, 2].map((c) => l[c] ?? '')), { rowLabels: lines.map((_, r) => `line ${r + 1}`), dense: true })
      const order: string[] = []
      const count = new Map<string, number>()
      const on = new Map<string, number[]>()
      let at0 = 0
      const I = t.grid('index', Array.from({ length: rows }, () => ['', '', '']), { colLabels: ['word', 'count', 'lines'], dense: true })
      t.step('start', `A text of ${lines.length === 1 ? 'one line' : `${lines.length} lines`}. The table under it is still empty.`)
      lines.forEach((words, r) =>
        words.forEach((w, c) => {
          const known = on.get(w) ?? []
          const add = !known.includes(r + 1)
          if (at0++ === asked && asked > 0)
            t.ask({
              q: `${w}${count.has(w) ? ' again' : ''}, on line ${r + 1}. What changes?`,
              answer: add ? 'Its count and its lines' : 'Only its count',
              wrong: [add ? 'Only its count' : 'Its count and its lines', 'Only its lines'],
              why: add ? `Line ${r + 1} is not in its list yet.` : `Line ${r + 1} is in its list already.`,
            })
          if (!count.has(w)) order.push(w)
          count.set(w, (count.get(w) ?? 0) + 1)
          if (add) known.push(r + 1)
          on.set(w, known)
          const at = order.indexOf(w)
          L.clear().role(r, c, 'active')
          I.clear()
          I.set(at, 0, w)
          I.set(at, 1, count.get(w)!)
          I.set(at, 2, known.join(' '))
          I.role(at, 1, 'compare')
          if (add) I.role(at, 2, 'compare')
          t.step(add ? 'line' : 'count', add ? `${w}: count ${count.get(w)}, and line ${r + 1} joins its list.` : `${w}: count ${count.get(w)}. Line ${r + 1} is in the list already.`)
        }),
      )
      L.clear()
      I.clear()
      t.step('done', 'One walk, two answers: how often, and where.')
      const top = [...order].sort((x, y) => count.get(y)! - count.get(x)! || (x < y ? -1 : 1))[0]
      t.print([top, ...on.get(top)!].join(' '))
      t.step('print', 'The word used most is looked up, and its lines are printed.')
    })
  },
}

/* ───────────── A walk on a map ───────────── */

const WAY: Record<string, [number, number, string]> = { n: [-1, 0, 'north'], e: [0, 1, 'east'], s: [1, 0, 'south'], w: [0, -1, 'west'] }

export const walk: Algorithm = {
  id: 'pl-proj-walk',
  title: 'Look first, then step',
  blurb: 'Each letter is a direction. A wall, or the edge of the map, keeps you where you are.',
  legend: { active: 'you', removed: 'can’t go there', done: 'been there' },
  inputs: [{ name: 'moves', label: 'Moves (n e s w, up to 7)', type: 'string', default: 'eesse' }],
  random: () => ({ moves: Array.from({ length: 5 }, () => 'nesw'[rint(0, 3)]).join('') }),
  code: {},
  run: (inp: Inputs) => {
    const moves = [...String(inp.moves ?? '').toLowerCase()].filter((c) => c in WAY).slice(0, 7)
    if (!moves.length) moves.push('e', 'e', 's')
    return trace((t) => {
      const map = ['.o#.', '..o.', '#...'].map((r) => [...r])
      let r = 0
      let c = 0
      let coins = 0
      const M = t.grid('map', map.map((row) => [...row]), { rowLabels: ['1', '2', '3'], colLabels: ['1', '2', '3', '4'] })
      const stand = () => {
        M.set(r, c, '@')
        M.role(r, c, 'active')
      }
      stand()
      t.step('start', 'You are the @. # is wall and o is a coin.', { at: '1 1', coins })
      moves.forEach((m, i) => {
        const [down, right, name] = WAY[m]
        const nr = r + down
        const nc = c + right
        const off = nr < 0 || nr === map.length || nc < 0 || nc === map[0].length
        const blocked = off || map[nr][nc] === '#'
        if (i === moves.length - 1) t.ask({ q: `Last move: ${name}. Does @ move?`, answer: blocked ? 'No' : 'Yes', wrong: [blocked ? 'Yes' : 'No'] })
        M.keep('done').role(r, c, 'active')
        if (blocked) {
          if (!off) M.role(nr, nc, 'removed')
          t.step('stay', off ? `${m}: ${name} is off the map. You stay.` : `${m}: ${name} is a wall. You stay.`, { at: `${r + 1} ${c + 1}`, coins })
          return
        }
        M.set(r, c, '.')
        M.role(r, c, 'done')
        r = nr
        c = nc
        const coin = map[r][c] === 'o'
        if (coin) coins++
        map[r][c] = '.'
        stand()
        t.step(coin ? 'coin' : 'go', coin ? `${m}: one step ${name}, and the coin is yours.` : `${m}: one step ${name}.`, { at: `${r + 1} ${c + 1}`, coins })
      })
      M.keep('done').role(r, c, 'active')
      t.print(`at ${r + 1} ${c + 1}`)
      t.step('print', `The walk ends at row ${r + 1}, column ${c + 1}.`, { at: `${r + 1} ${c + 1}`, coins })
    })
  },
}

/* ───────────── A key, a door and a lamp ───────────── */

export const lamp: Algorithm = {
  id: 'pl-proj-lamp',
  title: 'The key, the door and the lamp',
  blurb: 'Fetch the key, open the door, and be out before the oil is used up.',
  legend: { active: 'you', removed: 'closed' },
  inputs: [{ name: 'oil', label: 'Oil (steps of light)', type: 'number', default: '6', min: 1, max: 9 }],
  random: () => ({ oil: String(rint(3, 9)) }),
  code: {},
  run: (inp: Inputs) => {
    const oil = Math.max(1, Math.min(9, Math.trunc(typeof inp.oil === 'number' && Number.isFinite(inp.oil) ? inp.oil : 6)))
    return trace((t) => {
      const row = ['k', '.', 'D', '.', 'X']
      const M = t.grid('map', [[...row]])
      const O = t.array('oil', Array.from({ length: oil }, (_, i) => i + 1), { label: 'oil left, in steps', inline: true })
      let at = 1
      let key = false
      let steps = 0
      M.set(0, at, '@')
      M.role(0, at, 'active')
      t.step('start', 'k is a key, D a door and X the way out.', { steps, key: 'no' })
      const say = () => ({ steps, key: key ? 'yes' : 'no' })
      M.role(0, 2, 'removed')
      t.step('shut', 'East is the door. No key, so it is a wall. No oil is used.', say())
      for (const d of [-1, 1, 1, 1, 1]) {
        const to = at + d
        if (row[to] === 'X') t.ask({ q: `${steps} steps so far, oil for ${oil}. What comes?`, answer: 'out', wrong: ['dark'], why: 'The way out is looked at before the lamp.' })
        else if (steps + 1 === oil) t.ask({ q: `Step ${steps + 1}, and oil for ${oil}. What comes?`, answer: 'dark', wrong: ['out', 'one more step'] })
        M.clear().set(0, at, '.')
        at = to
        steps++
        O.remove(O.length - 1)
        const here = row[at]
        M.set(0, at, '@')
        M.role(0, at, 'active')
        if (here === 'X') {
          t.step('out', `You are out, after ${steps} steps.`, say())
          return
        }
        row[at] = '.'
        if (here === 'k') key = true
        const what = here === 'k' ? 'One step west: the key is yours.' : here === 'D' ? 'With the key, the door is open.' : 'One step east.'
        if (steps === oil) {
          t.step('dark', `${what} That was the last oil. Dark!`, say())
          return
        }
        t.step(here === 'k' ? 'key' : here === 'D' ? 'open' : 'go', what, say())
      }
    })
  },
}

export const algorithms: Algorithm[] = [...stories, ledger, report, clean, index, walk, lamp]
