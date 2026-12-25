import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed } from '../own'
import { stories } from './stories'

/*
 * Option, Result and ?: a value that may not be there, a chain that a None
 * falls through, an error that travels to the caller, and errors that say why.
 */

const one = (all: string[]) => all[rint(0, all.length - 1)]
const isInt = (w: string) => /^[+-]?\d{1,9}$/.test(w)

/* ───────────── There or not there ───────────── */

export const option: Algorithm = {
  id: 'pl-rust-res-option',
  title: 'There, or not there',
  blurb: 'Asha has 82, Ravi has 91. Who else is asked for?',
  legend: { active: 'now', compare: 'found' },
  inputs: [{ name: 'k', label: 'Name', type: 'string', default: 'om', hint: 'try asha' }],
  random: () => ({ k: one(['asha', 'ravi', 'om', 'tara']) }),
  code: {},
  run: (inp) => {
    const k = typed(inp.k, /^[a-z]{1,6}$/, 'Type a name of 1 to 6 small letters.')
    const marks: Record<string, number> = { asha: 82, ravi: 91 }
    const v = Object.hasOwn(marks, k) ? marks[k] : null
    const r = v === null ? 'None' : `Some(${v})`
    return trace((t) => {
      const M = t.map('m', { label: 'marks' })
      M.set('asha', 82).set('ravi', 91)
      const R = t.array('r', [' '], { label: 'r', index: false })
      const N = t.array('n', [' '], { label: 'n', index: false })
      if (v !== null) M.mark(k, 'compare')
      R.role(0, 'active')
      R.set(0, r)
      R.role(0, 'active')
      t.step('find', v === null ? `${k} is not there, so r is None.` : `${k} is there, so r is Some, with the mark in it.`)
      M.clear()
      R.clear()
      N.set(0, v ?? 0)
      N.role(0, 'active')
      t.step('match', v === null ? 'match has an arm for each case. This time the None arm runs, and gives 0.' : `match opens it: the Some arm runs, and x is ${v}.`)
      N.set(0, v ?? 0)
      N.role(0, 'active')
      t.step('or', 'unwrap_or(0) is the same in one call.')
      N.clear()
      t.ask({ q: `r is ${r}. What does r.unwrap() do?`, answer: v === null ? 'It panics' : `It gives ${v}`, wrong: v === null ? ['It gives 0', 'It gives None'] : ['It panics', `It gives ${r}`], why: 'unwrap says: I am sure that it is there. If not, the program stops.' })
      if (v === null) R.role(0, 'removed')
      t.step('unwrap', v === null ? 'It panics. So use unwrap only where None cannot happen.' : `This time it went well. For another name it would have panicked.`)
      R.clear()
      t.step('after', 'You cannot add 1 to an Option by mistake. First you have to open it.')
    }, { snug: true })
  },
}

/* ───────────── A None falls through ───────────── */

export const chain: Algorithm = {
  id: 'pl-rust-res-chain',
  title: 'A None falls through',
  blurb: 'Take the first word, read it as a number, double it. Two of these may fail.',
  legend: { active: 'now', dim: 'nothing left' },
  inputs: [{ name: 's', label: 'Text', type: 'string', default: '21 km', hint: 'up to 8 letters' }],
  random: () => ({ s: one(['21 km', 'x7', '8', 'om 5', '40 rs']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^[\w ]{0,8}$/, 'Type up to 8 letters, digits or spaces.')
    const w = s.split(' ').filter(Boolean)[0] ?? null
    const n = w !== null && isInt(w) ? Number(w) : null
    return trace((t) => {
      const G = t.grid('g', [[' '], [' '], [' '], [' ']], { rowLabels: ['next', 'and_then', 'map', 'unwrap_or'] })
      const put = (r: number, v: string) => {
        G.keep('dim')
        G.set(r, 0, v)
        G.role(r, 0, v === 'None' ? 'dim' : 'active')
      }
      put(0, w === null ? 'None' : `Some("${w}")`)
      t.step('next', w === null ? 'There is no word at all: None.' : 'The first word is there, wrapped in Some.')
      put(1, n === null ? 'None' : `Some(${n})`)
      t.step('then', w === null ? 'and_then finds None, and runs nothing.' : n === null ? `"${w}" is no number, so this step gives None.` : `"${w}" can be read, so this step gives a Some of its own.`)
      t.ask({ q: `map gets ${n === null ? 'None' : `Some(${n})`}. What does it hand on?`, answer: n === null ? 'None' : `Some(${n * 2})`, wrong: n === null ? ['Some(0)', 'It panics'] : [`${n * 2}`, `Some(${n})`], why: n === null ? 'There is nothing to double. The closure does not run.' : 'It works on the value inside, and wraps the result again.' })
      put(2, n === null ? 'None' : `Some(${n * 2})`)
      t.step('map', n === null ? 'None in, None out. The doubling never runs.' : `${n} becomes ${n * 2}, still inside Some.`)
      put(3, String(n === null ? 0 : n * 2))
      t.step('or', n === null ? 'Only here is it decided what None means: 0.' : 'The Some is taken off at the very end.')
      G.keep('dim')
      t.print(String(n === null ? 0 : n * 2))
      t.step('after', 'Two things could fail, and there is not one if.')
    }, { snug: true })
  },
}

/* ───────────── Out with the first error ───────────── */

export const question: Algorithm = {
  id: 'pl-rust-res-question',
  title: 'Out with the first error',
  blurb: 'sum adds up words. What if one of them is no number?',
  legend: { active: 'now', compare: 'this word', done: 'added', dim: 'never read' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: '12 x 5', hint: '2 to 4 words' }],
  random: () => ({ s: one(['12 x 5', '3 4 5', '7 1 two', 'a 1']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^\w{1,4}( \w{1,4}){1,3}$/, 'Type 2 to 4 words of up to 4 letters.')
    const list = s.split(' ')
    const bad = list.findIndex((w) => !isInt(w))
    const total = list.reduce((a, w) => a + (isInt(w) ? Number(w) : 0), 0)
    return trace((t) => {
      const W = t.array('w', list.map((w) => `"${w}"`), { index: false })
      const S = t.calls('s')
      S.push('main', { r: ' ' }).push('sum', { n: 0 }).role('n', 'active')
      t.step('call', 'main calls sum. n begins at 0.')
      let n = 0
      for (let i = 0; i < list.length; i++) {
        const w = list[i]
        W.clear()
        S.clear()
        for (let j = 0; j < i; j++) W.role(j, 'done')
        W.role(i, 'compare')
        if (!isInt(w)) {
          t.ask({ q: `parse gives an Err for "${w}". What does the ? do?`, answer: 'It ends sum with that Err', wrong: ['It passes the word over', 'It stops the program'], why: '? opens an Ok. An Err goes straight back to the caller.' })
          for (let j = i + 1; j < list.length; j++) W.role(j, 'dim')
          S.gives('Err(…)')
          t.step('add', `"${w}" cannot be read, so sum ends here. The words after it are never read.`)
          break
        }
        n += Number(w)
        S.set('n', n)
        S.role('n', 'active')
        t.step('add', `parse gives Ok(${Number(w)}). ? takes the Ok off, and n is ${n}.`)
      }
      if (bad < 0) {
        W.clear()
        t.ask({ q: 'All words were read. What does sum hand back?', answer: `Ok(${total})`, wrong: [String(total), `Some(${total})`], why: 'It promised a Result, so the number is wrapped.' })
        S.clear().gives(`Ok(${total})`)
        t.step('ok', 'All went well, and Ok says so.')
      }
      W.clear()
      S.clear().pop('r')
      t.step('back', bad < 0 ? 'main gets the number, wrapped in Ok.' : 'main gets the Err, and decides what to do with it.')
      S.clear()
      t.step('after', 'One sign for each place that may fail, and the first error goes out by itself.')
    }, { snug: true })
  },
}

/* ───────────── Say what went wrong ───────────── */

export const reason: Algorithm = {
  id: 'pl-rust-res-reason',
  title: 'Say what went wrong',
  blurb: 'Three people type their age. One bad answer must not stop the others.',
  legend: { active: 'now', done: 'fine', dim: 'refused' },
  inputs: [{ name: 's', label: 'Answers', type: 'string', default: '17 x 200', hint: 'three words' }],
  random: () => ({ s: one(['17 x 200', 'ten 34 130', '5 121 80', '40 no 7']) }),
  code: {},
  run: (inp) => {
    const s = typed(inp.s, /^\w{1,4}( \w{1,4}){2}$/, 'Type three words of up to 4 letters.')
    const list = s.split(' ')
    const judge = (w: string) => (!/^\d+$/.test(w) ? `${w} is no number` : Number(w) > 120 ? `${Number(w)} is too old` : 'ok')
    return trace((t) => {
      const G = t.grid('g', list.map(() => [' ']), { rowLabels: list, colLabels: ['age gives'] })
      t.step('start', 'age hands back a number, or a text that says what is wrong.')
      list.forEach((w, i) => {
        const j = judge(w)
        const shown = j === 'ok' ? `Ok(${Number(w)})` : `Err("${j}")`
        G.keep('done', 'dim')
        if (i === 2) t.ask({ q: `What does age("${w}") hand back?`, answer: shown, wrong: [/^\d+$/.test(w) ? `Ok(${Number(w)})` : 'Ok(0)', `Err("${w} is no number")`, `Err("${w} is too old")`].filter((x) => x !== shown).slice(0, 2), why: j === 'ok' ? 'It is a number, and not above 120.' : /^\d+$/.test(w) ? 'It can be read, but the check says no.' : 'parse fails, and map_err puts your words in its place.' })
        G.set(i, 0, shown)
        G.role(i, 0, 'active')
        t.step(j === 'ok' ? 'ok' : /^\d+$/.test(w) ? 'check' : 'parse', j === 'ok' ? `${w} is a number, and not above 120.` : /^\d+$/.test(w) ? `${w} is a number, but not a likely age. The function says so itself.` : `parse gives its own error. map_err puts your text in its place, with the value in it. ? sends it out.`)
        G.role(i, 0, j === 'ok' ? 'done' : 'dim')
      })
      t.step('after', 'All three were looked at. A wrong answer is an ordinary value, not a crash.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, option, chain, question, reason]
