import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Files: what is written waits in memory until the file is closed, a file read
 * from front to back, the close that still runs after an error, and a name
 * that is not in the folder. JavaScript, Go and Rust write straight to the
 * disk here; the others collect first.
 */

/** Writes wait in memory first (a buffer). */
const collects = (lang: PlLang) => lang === 'c' || lang === 'cpp' || lang === 'java' || lang === 'python'
const byValue = (lang: PlLang) => lang === 'c' || lang === 'go' || lang === 'rust'
const isNum = (w: string) => /^-?\d+$/.test(w)
const split = (v: unknown, d: string, max: number) => {
  const ws = String(v ?? '').trim().split(/\s+/).filter(Boolean).slice(0, max)
  return ws.length ? ws.map((w) => w.slice(0, 5)) : d.split(' ')
}

/* ───────────── Write, then close ───────────── */

export const save: Algorithm = {
  id: 'pl-file-write',
  title: 'On its way to the disk',
  legend: { write: 'written now' },
  inputs: [{ name: 'words', label: 'words', type: 'string', default: 'tea milk', maxLen: 15 }],
  random: () => ({ words: [['tea milk', 'rice tea'], ['salt milk', 'eggs tea']][rint(0, 1)][rint(0, 1)] }),
  code: {},
  run: (inp, lang = 'python') => {
    const words = split(inp.words, 'tea milk', 3)
    const wait = collects(lang)
    return trace((t) => {
      const n = Math.max(2, words.length)
      const M = t.array('mem', Array.from({ length: n }, () => ''), { label: wait ? 'waiting in memory' : 'in the program', index: false })
      const D = t.array('disk', ['old', ...Array.from({ length: n - 1 }, () => '')], { label: 'list.txt, on the disk', index: false })
      t.step('start', 'list.txt is on the disk. It still holds something old.')
      D.set(0, '')
      t.step('open', 'Opened for writing. What was in it is gone.')
      words.forEach((w, i) => {
        M.clear()
        D.clear()
        M.set(i, w)
        M.role(i, 'write')
        if (!wait) {
          D.set(i, w)
          D.role(i, 'write')
        }
        if (i === 0) t.ask({ q: `The program writes ${w}. What is on the disk now?`, answer: wait ? 'nothing yet' : w, wrong: [wait ? w : 'nothing yet', 'old'] })
        t.step('put', wait ? `${w} is written, but it only waits in memory.` : `${w} goes straight to the disk.`)
      })
      M.clear()
      D.clear()
      if (wait) {
        words.forEach((w, i) => {
          D.set(i, w)
          D.role(i, 'write')
          M.set(i, '')
        })
        t.step('close', 'Closing sends all of it to the disk.')
      } else {
        words.forEach((_, i) => M.set(i, ''))
        t.step('close', 'Closed. The computer can give the file to others.')
      }
      D.clear()
      t.step('done', 'The program ends. The file stays.')
    })
  },
}

/* ───────────── Front to back ───────────── */

export const read: Algorithm = {
  id: 'pl-file-lines',
  title: 'From front to back',
  legend: { active: 'read now' },
  inputs: [{ name: 'prices', label: 'lines', type: 'array', default: '20 30 5', maxLen: 3, min: 0, max: 99 }],
  random: () => ({ prices: [rint(5, 60), rint(5, 60), rint(5, 60)].join(' ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const raw = Array.isArray(inp.prices) ? inp.prices.slice(0, 3).map(Number).filter(Number.isFinite) : []
    const prices = raw.length ? raw : [20, 30, 5]
    return trace((t) => {
      const G = t.grid('g', prices.map((p) => [p, '']), { rowLabels: prices.map((_, i) => `line ${i + 1}`), colLabels: ['the file', 'total'] })
      let total = 0
      t.step('start', 'The file is open. Reading starts at the front.')
      prices.forEach((p, i) => {
        G.clear()
        G.role(i, 0, 'active')
        total += p
        G.set(i, 1, total)
        t.step('read', i ? `The next line: ${p}. total is ${total}.` : `Line 1 is ${p}. total is ${total}.`)
      })
      G.clear()
      t.ask({ q: 'The last line is read. What does one more read find?', answer: 'the end', wrong: ['a blank', 'line 1'] })
      t.step('end', 'Nothing is left. That is how the loop knows to stop.')
      t.print(String(total))
      t.step('done', lang === 'js' ? 'split needed the whole text in memory. For small files that is fine.' : 'Only one line was in memory at a time.')
    })
  },
}

/* ───────────── Closed after all ───────────── */

export const shut: Algorithm = {
  id: 'pl-file-close',
  title: 'Closed after all',
  legend: { active: 'read now', removed: 'can’t be read' },
  inputs: [{ name: 'marks', label: 'lines', type: 'string', default: '80 x 90', maxLen: 12 }],
  random: () => ({ marks: ['80 x 90', 'x 70', '60 75 ?', '50 60'][rint(0, 3)] }),
  code: {},
  run: (inp, lang = 'python') => {
    const words = split(inp.marks, '80 x 90', 3)
    const bad = words.findIndex((w) => !isNum(w))
    return trace((t) => {
      const L = t.array('lines', words, { label: 'the lines', index: false })
      const S = t.array('state', ['open'], { label: 'the file is', index: false })
      t.step('open', 'The file is opened, and its closing is arranged.')
      const last = bad < 0 ? words.length : bad
      for (let i = 0; i < last; i++) {
        L.clear()
        L.role(i, 'active')
        t.step('read', `${words[i]} is a number. On to the next line.`)
      }
      L.clear()
      if (bad >= 0) {
        L.role(bad, 'removed')
        t.step('fail', lang === 'c' ? `${words[bad]} is no number. ok is false now, so the loop ends.` : byValue(lang) ? `${words[bad]} is no number. The function returns an error, here and now.` : `${words[bad]} is no number. An error is thrown, here and now.`)
      }
      t.ask({ q: bad >= 0 ? 'It stops in the middle. What is the file now?' : 'All lines are read. What is the file now?', answer: 'closed', wrong: ['still open', 'deleted'] })
      L.clear()
      S.set(0, 'closed')
      S.role(0, 'active')
      t.step('close', 'On the way out, the file is closed first.')
      S.clear()
      t.print(bad >= 0 ? 'bad line' : 'all read')
      if (bad >= 0) t.step('tell', 'Only then does the caller hear of the error.')
      else t.step('done', 'The same close, and no error to report.')
    })
  },
}

/* ───────────── Not in the folder ───────────── */

/** best.txt is not there yet, as on every first run. */
const FOLDER: Record<string, string> = { 'last.txt': '70', 'week.txt': '40' }
/** The same letters in another order: a typing mistake, not a new file. */
const letters = (s: string) => [...s.toLowerCase()].sort().join('')
export const find: Algorithm = {
  id: 'pl-file-missing',
  title: 'Not in the folder',
  legend: { compare: 'looked at now', found: 'this is it', removed: 'not there' },
  inputs: [{ name: 'name', label: 'file', type: 'string', default: 'best.txt', maxLen: 8, hint: 'try last.txt, then lats.txt' }],
  random: () => ({ name: ['best.txt', 'last.txt', 'lats.txt', 'week.txt'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const name = String(inp.name ?? '').trim().slice(0, 8) || 'best.txt'
    const names = Object.keys(FOLDER)
    const at = names.indexOf(name)
    const meant = at < 0 ? names.find((n) => letters(n) === letters(name)) : undefined
    return trace((t) => {
      const W = t.array('want', [name], { label: 'wanted', index: false })
      const F = t.array('folder', names, { label: 'in the folder', index: false })
      t.step('start', `The program wants to open ${name}.`)
      for (let i = 0; i < names.length; i++) {
        F.clear()
        F.role(i, i === at ? 'found' : 'compare')
        t.step('look', i === at ? `${names[i]}: that is the one.` : `${names[i]} is another file.`)
        if (i === at) break
      }
      F.clear()
      if (at < 0) {
        W.role(0, 'removed')
        t.ask({ q: 'It is not there. What does the program get?', answer: 'an error', wrong: ['empty text', 'last.txt'] })
        t.step('fail', 'Nothing to open: the program gets an error.')
        W.clear()
        t.step('plan', meant ? 'The plan takes over: start with 0.' : 'It has a plan for that: start with 0.')
      } else {
        t.ask({ q: 'The file is there. What does the program get?', answer: 'its text', wrong: ['its name', 'an error'] })
        t.step('found', `It is opened and read: ${FOLDER[name]}.`)
      }
      t.print(at < 0 ? '0' : FOLDER[name])
      t.step('done', meant ? `But ${FOLDER[meant]} was waiting in ${meant}. A wrong letter looks just like a first run.` : at < 0 ? 'On the first run nothing is saved yet. That is no mistake.' : 'This time the plan was not needed.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, save, read, shut, find]
