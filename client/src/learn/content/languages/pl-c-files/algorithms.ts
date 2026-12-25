import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Files in C: text that waits in the buffer, a long line in pieces, feof that
 * answers too late, a jump to a record, and errno after a failed open.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const words = (v: unknown, d: string, max: number, len: number) => {
  const w = String(v ?? '').replace(/["\\]/g, '').split(/[\s,]+/).filter(Boolean).slice(0, max).map((x) => x.slice(0, len))
  return w.length ? w : d.split(' ')
}
const nums = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max).map((x) => Math.trunc(x)) : d)
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]

/* ───────────── The buffer ───────────── */

export const buf: Algorithm = {
  id: 'pl-c-fil-buf',
  title: 'Where does the text wait?',
  blurb: 'Between your program and the file there is a buffer.',
  legend: { active: 'just printed', done: 'in the file', dim: 'waiting' },
  inputs: [{ name: 'w', label: 'Words', type: 'string', default: 'tea milk', hint: 'one to three short words' }],
  random: () => ({ w: pick(['tea milk', 'rice', 'pen ink cap', 'red blue']) }),
  code: {},
  run: (inp) => {
    const w = words(inp.w, 'tea milk', 3, 5)
    return trace((t) => {
      const B = t.array('b', w.map(() => ''), { label: 'buffer, in memory', index: false })
      const F = t.array('f', w.map(() => ''), { label: 'list.txt, on the disk', index: false })
      t.step('open', 'The file is there now, and it is empty. So is its buffer.')
      w.forEach((x, i) => {
        B.clear()
        for (let k = 0; k < i; k++) B.role(k, 'dim')
        B.set(i, x)
        B.role(i, 'active')
        t.step('put', `fprintf puts ${x} into the buffer. Nothing goes to the disk yet.`)
      })
      t.ask({ q: 'The program crashes now. What is in the file?', answer: 'nothing', wrong: [w.join(' '), w.length > 1 ? w[0] : 'half of it'], why: 'Everything is still in the buffer, and the buffer ends with the program.' })
      B.clear()
      for (let k = 0; k < w.length; k++) B.role(k, 'dim')
      t.step('wait', 'All printed, and the file is still empty.')
      B.clear()
      w.forEach((x, i) => {
        B.set(i, '')
        F.set(i, x)
        F.role(i, 'done')
      })
      t.step('close', 'fclose sends what is left, in one trip, and closes the file.')
      F.clear()
      t.step('after', 'Now the file has it, even if the program crashes in its next line.')
    }, { snug: true })
  },
}

/* ───────────── fgets ───────────── */

export const fgets: Algorithm = {
  id: 'pl-c-fil-fgets',
  title: 'fgets with a short array',
  blurb: 'Each call takes characters until the array is full, or the line ends.',
  legend: { active: 'read now', dim: 'read before', done: 'in s' },
  inputs: [
    { name: 'w', label: 'Two lines', type: 'string', default: 'chai tea', hint: 'two words, at most 5 letters each' },
    { name: 'n', label: 'Places in s', type: 'number', default: '4', min: 3, max: 7 },
  ],
  random: () => ({ w: pick(['chai tea', 'ok rice', 'milk tea', 'a jam']), n: String(rint(3, 6)) }),
  code: {},
  run: (inp) => {
    const w = words(inp.w, 'chai tea', 2, 5).map((x) => x.slice(0, 4))
    const n = num(inp.n, 4, 3, 7)
    const f = `${w.join('↵')}↵`
    return trace((t) => {
      const F = t.array('f', [...f], { label: 'the file', dense: true, index: false })
      const S = t.array('s', Array(n).fill(''), { label: `s, ${n} places`, dense: true, index: false })
      F.ptr('here', 0)
      t.step('start', `One of the ${n} places is for the end mark, so ${n - 1} characters fit.`)
      let at = 0
      let calls = 0
      while (at < f.length) {
        let end = at
        while (end < f.length && end - at < n - 1 && f[end] !== '↵') end++
        if (end - at < n - 1 && f[end] === '↵') end++
        const piece = f.slice(at, end)
        calls++
        if (calls === 2) t.ask({ q: 'What does the next fgets put into s?', answer: piece, wrong: [f.slice(at, at + n - 1), f.slice(0, Math.min(n - 1, f.indexOf('↵') + 1)), f.slice(at).split('↵')[1] ? `${f.slice(at).split('↵')[1]}↵` : 'nothing', 'nothing'].filter((x, i, a) => a.indexOf(x) === i).slice(0, 3), why: 'It goes on where it stopped, up to the newline.' })
        F.clear()
        S.clear()
        for (let k = 0; k < at; k++) F.role(k, 'dim')
        for (let k = at; k < end; k++) F.role(k, 'active')
        for (let k = 0; k < n; k++) S.set(k, k < piece.length ? piece[k] : k === piece.length ? '\\0' : S.get(k)!)
        for (let k = 0; k <= piece.length; k++) S.role(k, 'done')
        F.ptr('here', end < f.length ? end : null)
        t.step('read', piece.endsWith('↵') ? 'It meets a newline, takes it along, and stops.' : 'The array is full. It stops in the middle of the line.', { calls })
        at = end
      }
      F.clear()
      S.clear()
      for (let k = 0; k < f.length; k++) F.role(k, 'dim')
      t.step('end', 'Nothing is left. fgets gives NULL, and s stays as it was.', { calls })
      t.step('after', `Two lines, ${calls} calls. Only a piece with ↵ ends a line.`, { calls })
    }, { snug: true })
  },
}

/* ───────────── feof ───────────── */

export const eof: Algorithm = {
  id: 'pl-c-fil-eof',
  title: 'One time too many',
  blurb: 'feof says yes only after a read has failed.',
  legend: { active: 'read now', done: 'read before', removed: 'added a second time' },
  inputs: [{ name: 'a', label: 'In the file', type: 'array', default: '70 85', maxLen: 4 }],
  random: () => ({ a: rarr(rint(1, 4), 10, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [70, 85], 4)
    return trace((t) => {
      const F = t.array('f', [...a, 'end'], { label: 'the file', index: false })
      const X = t.array('x', [0], { label: 'x', index: false })
      const S = t.array('sum', [0], { label: 'sum', index: false })
      let sum = 0
      F.ptr('here', 0)
      t.step('start', 'The file is open, and we stand at its start.')
      const before = (n: number) => {
        F.clear()
        X.clear()
        S.clear()
        for (let k = 0; k < n; k++) F.role(k, 'done')
      }
      a.forEach((v, i) => {
        sum += v
        before(i)
        F.role(i, 'active').ptr('here', i + 1)
        X.set(0, v)
        S.set(0, sum)
        t.step('read', `Not at the end. Read ${v} and add it: ${sum}.`)
      })
      const last = a[a.length - 1]
      t.ask({ q: `${last} was the last number. What does feof say now?`, answer: 'not at the end', wrong: ['at the end'], why: 'Nobody has tried to read further.' })
      before(a.length)
      t.step('test', 'feof says no, because no read has failed yet. So the loop goes round again.')
      before(a.length)
      t.step('fail', `Now the read fails, and x is not touched. It still holds ${last}.`)
      sum += last
      before(a.length)
      X.role(0, 'removed')
      S.set(0, sum)
      t.step('add', `${last} is added a second time: ${sum}.`)
      before(a.length)
      t.print(String(sum))
      t.step('after', `Now feof says yes, one pass too late. The right sum is ${sum - last}.`)
    }, { snug: true })
  },
}

/* ───────────── fseek ───────────── */

export const seek: Algorithm = {
  id: 'pl-c-fil-seek',
  title: 'Jump to a number',
  blurb: 'Every int has 4 bytes, so the place of number k can be worked out.',
  legend: { active: 'read now', dim: 'never read' },
  inputs: [
    { name: 'a', label: 'In the file', type: 'array', default: '10 20 30 40', maxLen: 5 },
    { name: 'k', label: 'k', type: 'number', default: '2', min: 0, max: 5 },
  ],
  random: () => ({ a: rarr(rint(3, 5), 10, 99).join(' '), k: String(rint(0, 3)) }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [10, 20, 30, 40], 5)
    const k = num(inp.k, 2, 0, 5)
    return trace((t) => {
      const F = t.array('f', a, { address: { base: 0, size: 4 } })
      F.ptr('here', 0)
      t.step('open', `${a.length} ints, 4 bytes each. A file starts at byte 0.`, { place: 0 })
      const there = k < a.length
      F.ptr('here', there ? k : null)
      if (there) for (let i = 0; i < k; i++) F.role(i, 'dim')
      t.step('seek', `Jump to byte ${k} × 4 = ${k * 4}. ${k ? 'Nothing before it is read.' : 'We are there already.'}`, { place: k * 4 })
      if (!there) {
        t.ask({ q: `The file has ${a.length * 4} bytes. What does fread hand back?`, answer: '0', wrong: ['1', '4'], why: 'It counts the numbers it got.' })
        t.step('none', `Behind the end there is nothing. fread gives 0, and x is not touched.`, { place: k * 4 })
        return
      }
      F.role(k, 'active').ptr('here', k + 1 < a.length ? k + 1 : null)
      t.ask({ q: 'fread takes one int. Where does the file stand after that?', answer: `byte ${k * 4 + 4}`, wrong: [`byte ${k * 4}`, `byte ${k * 4 + 1}`], why: 'Each read moves the place along by what it took.' })
      t.step('read', `x is ${a[k]}. The place moved on by 4 bytes.`, { place: k * 4 + 4, x: a[k] })
      F.clear()
      for (let i = 0; i < k; i++) F.role(i, 'dim')
      t.print(String(a[k]))
      t.step('after', 'One jump and one read, whether the file holds five numbers or five million.', { place: k * 4 + 4, x: a[k] })
    }, { snug: true })
  },
}

/* ───────────── errno ───────────── */

const FILES: Record<string, number> = { 'marks.txt': 0, 'secret.txt': 13 }

export const err: Algorithm = {
  id: 'pl-c-fil-err',
  title: 'fopen says no',
  blurb: 'A folder with two files. You may not open secret.txt.',
  legend: { active: 'now', removed: 'failed', write: 'the reason' },
  inputs: [{ name: 'name', label: 'Open', type: 'string', default: 'mark.txt', hint: 'marks.txt, secret.txt, or any other name' }],
  random: () => ({ name: pick(['marks.txt', 'secret.txt', 'mark.txt', 'Marks.txt']) }),
  code: {},
  run: (inp) => {
    const name = String(inp.name ?? '').replace(/["\\\s]/g, '').slice(0, 14) || 'mark.txt'
    const code = FILES[name] ?? 2
    const says = code === 13 ? 'Permission denied' : 'No such file or directory'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { errno: 0 }).object('dir', 'the folder', ['marks.txt', 'secret.txt'])
      t.step('start', `main wants to read ${name}.`)
      t.ask({ q: `What does fopen hand back for ${name}?`, answer: code ? 'NULL' : 'an open file', wrong: [code ? 'an open file' : 'NULL', 'a message'], why: code ? 'It cannot open it, and NULL is how it says so.' : 'It is there, and you may read it.' })
      S.clear().set('f', code ? 'NULL' : 'open').role('f', code ? 'removed' : 'active')
      if (code) S.set('errno', code)
      t.step('open', code ? `f is NULL, and errno is now ${code}: the number of the reason.` : 'f is an open file. errno was not needed.')
      if (code) {
        S.clear().role('errno', 'write')
        t.print(`${name}: ${says}`)
        t.step('fail', `perror looks up ${code} and prints your text, a colon and the reason.`)
        S.clear()
        t.step('out', code === 2 ? 'Now the user can see it: the name is not spelt right.' : 'The file is there. The user needs permission, not a new file.')
      } else {
        S.clear().set('x', 70).role('x', 'active')
        t.print('70')
        t.step('read', 'The number in it is 70.')
        S.clear().set('f', 'closed')
        t.step('close', 'Only what was opened gets closed.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, buf, fgets, eof, seek, err]
