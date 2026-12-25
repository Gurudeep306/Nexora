import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Errors: one bad word among numbers, an error on its way up the calls, an
 * amount that is refused, and what a hidden error does to an average. In C,
 * Go and Rust an error is a value that is handed back; elsewhere it is thrown.
 */

/** Errors are ordinary values here: nothing is thrown. */
const byValue = (lang: PlLang) => lang === 'c' || lang === 'go' || lang === 'rust'
const isNum = (w: string) => /^-?\d+$/.test(w)
/** What this language calls the part that deals with an error. */
const catcher = (lang: PlLang) => (lang === 'python' ? 'except' : 'catch')
const split = (v: unknown, d: string) => {
  const ws = String(v ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 4)
  return ws.length ? ws.map((w) => w.slice(0, 6)) : d.split(' ')
}
const oneBad = (lo: number, hi: number) => {
  const ws = Array.from({ length: 3 }, () => String(rint(lo, hi)))
  ws[rint(0, 2)] = ['x', 'two', 'no', '?'][rint(0, 3)]
  return ws.join(' ')
}

/* ───────────── One bad word ───────────── */

export const parse: Algorithm = {
  id: 'pl-err-parse',
  title: 'One bad word',
  legend: { active: 'read now', removed: 'not a number' },
  inputs: [{ name: 'words', label: 'words', type: 'string', default: '7 x 5', maxLen: 16 }],
  random: () => ({ words: oneBad(2, 30) }),
  code: {},
  run: (inp, lang = 'python') => {
    const words = split(inp.words, '7 x 5')
    const value = byValue(lang)
    return trace((t) => {
      const W = t.array('words', words, { label: 'words', index: false })
      const T = t.array('total', [0], { label: 'total', index: false })
      let total = 0
      let asked = false
      t.step('start', 'Text comes in. Some of it may not be a number.')
      words.forEach((w, i) => {
        W.clear()
        T.clear()
        W.role(i, 'active')
        t.step('try', `Try to read ${w} as a number.`)
        W.clear()
        if (isNum(w)) {
          total += Number(w)
          T.set(0, total)
          T.role(0, 'active')
          t.step('add', `It worked. total is ${total} now.`)
          return
        }
        W.role(i, 'removed')
        if (!asked) t.ask({ q: `${w} is not a number. What is total after this?`, answer: String(total), wrong: ['nothing', String(total + 1)] })
        asked = true
        t.print(`skip ${w}`)
        t.step('fail', value ? `The call says: this failed. The adding is skipped.` : `The call fails. The rest of try is skipped, and ${catcher(lang)} runs.`)
      })
      W.clear()
      T.clear()
      t.print(String(total))
      t.step('done', words.every(isNum) ? 'No word failed this time.' : 'One bad word did not end the program.')
    })
  },
}

/* ───────────── The way up ───────────── */

const MENU: Record<string, number> = { tea: 20, milk: 30 }
export const way: Algorithm = {
  id: 'pl-err-way',
  title: 'The way up',
  legend: { active: 'handed back', removed: 'the error' },
  inputs: [{ name: 'item', label: 'item', type: 'string', default: 'cake', maxLen: 6 }],
  random: () => ({ item: ['cake', 'tea', 'milk', 'rice'][rint(0, 3)] }),
  code: {},
  run: (inp, lang = 'python') => {
    const item = String(inp.item ?? '').trim().toLowerCase().slice(0, 6) || 'cake'
    const p = Object.hasOwn(MENU, item) ? MENU[item] : null
    const value = byValue(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Calls')
      S.push('main', {})
      t.step('start', `main wants a bill for ${item}.`)
      S.push('bill', {})
      t.step('bill', 'bill needs the price first.')
      S.push('price', { item })
      t.step('price', `price looks for ${item} on the menu.`)
      if (p !== null) {
        S.gives(p)
        t.ask({ q: `price hands back ${p}. Where does the program go on?`, answer: 'In bill', wrong: ['In main', 'Nowhere'] })
        S.pop('p')
        t.step('add', `bill has its price and adds 5: ${p + 5}.`)
        S.clear().gives(p + 5).pop()
        t.print(String(p + 5))
        t.step('show', 'main prints the bill. Nothing failed.')
        return
      }
      S.role('item', 'removed')
      t.step('fail', value ? `There is no ${item}. price hands back an error.` : `There is no ${item}. price throws an error.`)
      t.ask({ q: `price has failed. Where does the program go on?`, answer: value ? 'In bill' : 'In main', wrong: [value ? 'In main' : 'In bill', 'Nowhere'] })
      if (value) {
        S.clear().pop()
        S.set('p', 'error').role('p', 'removed')
        t.step('pass', 'bill looks at what it got, and hands the error on.')
        S.clear().pop()
        t.print('no bill')
        t.step('catch', 'main gets the error and decides: no bill.')
      } else {
        S.clear().pop()
        S.pop()
        t.print('no bill')
        t.step('catch', `bill has no ${catcher(lang)}, so its call ends too. main has one: no bill.`)
      }
    })
  },
}

/* ───────────── Refuse, or take ───────────── */

export const till: Algorithm = {
  id: 'pl-err-refuse',
  title: 'Check first',
  legend: { active: 'taken', removed: 'refused' },
  inputs: [{ name: 'takes', label: 'amounts', type: 'array', default: '30 90 20', maxLen: 4, min: 1, max: 200 }],
  random: () => ({ takes: [rint(20, 60), rint(85, 120), rint(5, 30)].join(' ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const raw = Array.isArray(inp.takes) ? inp.takes.slice(0, 4).map(Number).filter((n) => Number.isFinite(n) && n > 0) : []
    const takes = raw.length ? raw : [30, 90, 20]
    return trace((t) => {
      const A = t.array('takes', takes, { label: 'asked for', index: false })
      const B = t.array('balance', [100], { label: 'balance', index: false })
      let left = 100
      let asked = false
      t.step('start', `There are 100. ${takes.length === 1 ? 'Someone wants' : 'Several people want'} some of it.`)
      takes.forEach((n, i) => {
        A.clear()
        B.clear()
        const no = n > left
        if (!asked && (no || i === takes.length - 1)) {
          t.ask({ q: `Take ${n}, with ${left} there. What is balance after?`, answer: String(no ? left : left - n), wrong: [String(no ? left - n : left), '0'] })
          asked = true
        }
        if (no) {
          A.role(i, 'removed')
          t.step('refuse', byValue(lang) ? `${n} is more than ${left}. It hands back an error and touches nothing.` : `${n} is more than ${left}. It throws, before anything is changed.`)
          return
        }
        left -= n
        A.role(i, 'active')
        B.set(0, left)
        t.step('take', `${n} is there. balance is ${left} now.`)
      })
      A.clear()
      B.clear()
      t.print(`${left} left`)
      t.step('done', takes.reduce((a, b) => a + b, 0) + left === 100 ? 'Nobody had to be refused.' : 'Every refusal left balance as it was.')
    })
  },
}

/* ───────────── Hide it, or say it ───────────── */

export const hide: Algorithm = {
  id: 'pl-err-hide',
  title: 'Hide it, or say it',
  legend: { active: 'counted now', removed: 'made up' },
  inputs: [{ name: 'words', label: 'marks', type: 'string', default: '80 x 90', maxLen: 12 }],
  random: () => ({ words: oneBad(40, 99) }),
  code: {},
  run: (inp) => {
    const words = split(inp.words, '80 x 90').slice(0, 4)
    const good = words.filter(isNum).map(Number)
    const sum = good.reduce((a, b) => a + b, 0)
    const low = Math.floor(sum / words.length)
    const right = String(Math.floor(sum / (good.length || 1)))
    return trace((t) => {
      const G = t.grid('g', [...words.map((w) => [w, '', '']), ['', '', '']], { rowLabels: [...words.map(() => ''), 'average'], colLabels: ['word', 'hide it', 'say it'] })
      if (!good.length) {
        t.step('start', 'No number here, so there is no average. Put a mark in and run again.')
        return
      }
      t.step('start', 'Two programs read the same marks.')
      words.forEach((w, i) => {
        G.clear()
        const ok = isNum(w)
        G.set(i, 1, ok ? w : 0)
        G.set(i, 2, ok ? w : 'skip')
        G.role(i, 1, ok ? 'active' : 'removed')
        t.step(ok ? 'read' : 'bad', ok ? `${w} is a mark. Both count it.` : `${w} is not. One writes 0, the other leaves it out and says so.`)
      })
      G.clear()
      G.set(words.length, 1, low)
      if (good.length < words.length) t.ask({ q: 'The first program counted a 0. What average does it get?', answer: String(low), wrong: [right, String(right === String(low + 10) ? low + 5 : low + 10)] })
      t.print(String(low))
      t.step('hide', good.length < words.length ? `${low}. It looks like an answer, and nobody will ask.` : `${low}. Nothing had to be hidden.`)
      G.set(words.length, 2, right)
      G.role(words.length, 2, 'active')
      t.print(`${right} ${words.length - good.length}`)
      t.step('say', good.length < words.length ? `${right}, with a word about what is missing.` : 'Both agree when all is well.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, parse, way, till, hide]
