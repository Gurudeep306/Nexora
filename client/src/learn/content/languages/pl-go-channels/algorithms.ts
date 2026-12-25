import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Channels: a value from hand to hand, a channel with places, the end of a
 * channel, and workers that take their jobs from one line.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── From hand to hand ───────────── */

export const handover: Algorithm = {
  id: 'pl-go-ch-handover',
  title: 'From hand to hand',
  blurb: 'A plain channel holds nothing. The sender waits until somebody takes the value.',
  legend: { active: 'handed over now' },
  inputs: [{ name: 'xs', label: 'Two values', type: 'array', default: '7, 9', maxLen: 2, hint: 'two numbers' }],
  random: () => ({ xs: rarr(2, 1, 99).join(', ') }),
  code: {},
  run: (inp) => {
    const [a, b] = wholes(inp.xs, 2, 2, -99, 99)
    return trace((t) => {
      const G = t.grid('g', [['runs', '–'], ['runs', '–']], { rowLabels: ['sender', 'main'], colLabels: ['does', 'has'] })
      t.step('start', 'Two goroutines and one channel. The channel has no room for a value.')
      G.set(0, 1, a)
      G.set(0, 0, 'waits')
      t.step('send', `The sender wants to send ${a}. Nobody is there to take it, so it waits.`)
      G.set(0, 0, 'runs')
      G.set(0, 1, '–')
      G.set(1, 1, a)
      G.role(1, 1, 'active')
      t.step('take', `main comes and takes it. ${a} goes from hand to hand, and now both go on.`)
      G.clear().set(1, 0, 'waits')
      G.set(1, 1, '–')
      t.step('early', 'This time main is earlier. It wants a value, but there is none.')
      t.ask({ q: 'What does main do now?', answer: 'it waits', wrong: ['it gets 0', 'it is an error'], why: 'To receive waits as well, until somebody sends.' })
      G.set(0, 1, b)
      t.step('send2', `main waits. The sender has the next value ready: ${b}.`)
      G.set(0, 1, '–')
      G.set(1, 0, 'runs')
      G.set(1, 1, b)
      G.role(1, 1, 'active')
      t.step('take2', `main was waiting already, so ${b} is handed over at once.`)
      G.clear()
      t.print(`${a} ${b}`)
      t.step('after', 'Whoever comes first waits for the other. So a channel also keeps two goroutines in step.')
    }, { snug: true })
  },
}

/* ───────────── A channel with places ───────────── */

export const buffer: Algorithm = {
  id: 'pl-go-ch-buffer',
  title: 'A shelf between the two',
  blurb: 'With a buffer, the sender can go on until the places are full.',
  legend: { write: 'put there now' },
  inputs: [{ name: 'c', label: 'Places', type: 'number', default: '2', min: 1, max: 3 }],
  random: () => ({ c: String(rint(1, 3)) }),
  code: {},
  run: (inp) => {
    const c = whole(inp.c, 1, 3)
    return trace((t) => {
      const B = t.array('b', Array(c).fill('–') as string[], { label: `ch: ${c} place${c === 1 ? '' : 's'}`, index: false })
      const S = t.grid('s', [['runs', 'busy']], { rowLabels: [''], colLabels: ['sender', 'main'] })
      const held: number[] = []
      const show = (w?: number) => {
        B.clear()
        for (let i = 0; i < c; i++) B.set(i, i < held.length ? held[i] : '–')
        if (w !== undefined) B.role(w, 'write')
      }
      t.step('start', 'The sender will send 1, 2, 3 and 4. main is busy with something else.')
      for (let v = 1; v <= c; v++) {
        held.push(v)
        show(held.length - 1)
        t.step('send', `${v} goes into a free place. The sender need not wait.`)
      }
      t.ask({ q: `Next comes ${c + 1}. What happens?`, answer: 'the sender waits', wrong: ['1 is overwritten', `${c + 1} is lost`], why: 'All places are taken. Nothing is ever thrown away.' })
      show()
      S.set(0, 0, `waits, ${c + 1}`)
      t.step('full', `Full. The sender stands there with its ${c + 1}.`)
      const got: number[] = []
      let next = c + 1
      S.set(0, 1, 'takes')
      while (held.length) {
        got.push(held.shift()!)
        const goes = next <= 4
        if (goes) held.push(next++)
        S.set(0, 0, next <= 4 ? `waits, ${next}` : 'done')
        show(goes ? held.length - 1 : undefined)
        t.step('take', goes ? `main takes ${got[got.length - 1]}. A place is free, and ${next - 1} moves in.` : `main takes ${got[got.length - 1]}.`)
      }
      t.print(got.join(' '))
      t.step('after', 'They come out in the order they went in: 1, 2, 3, 4.')
    }, { snug: true })
  },
}

/* ───────────── The end of a channel ───────────── */

export const close: Algorithm = {
  id: 'pl-go-ch-close',
  title: 'Nothing more will come',
  blurb: 'close says that no more values will be sent. What is still inside can be taken out.',
  legend: { active: 'taken now', dim: 'closed' },
  inputs: [{ name: 'xs', label: 'Values in it', type: 'array', default: '4, 0, 6', maxLen: 3, hint: '1 to 3 numbers' }],
  random: () => ({ xs: pick(['4, 0, 6', '5', '1, 2', '0, 0', '9, 8, 7']) }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 1, 3, 0, 99)
    return trace((t) => {
      const C = t.array('c', xs, { label: 'ch', index: false, capacity: 3 })
      const R = t.grid('r', [['open', '–', '–']], { rowLabels: [''], colLabels: ['ch is', 'v', 'ok'] })
      t.step('start', `ch holds ${xs.length} value${xs.length === 1 ? '' : 's'}.`)
      R.set(0, 0, 'closed')
      t.step('close', 'close(ch): no more sending. Nothing is thrown away.')
      xs.forEach((x, i) => {
        if (i === 0) t.ask({ q: 'ch is closed. Can the values still be taken out?', answer: 'yes, all of them', wrong: ['no, they are lost', 'only the first'], why: 'close ends only the sending.' })
        C.remove(0)
        R.clear().set(0, 1, x)
        R.set(0, 2, 'true')
        R.role(0, 1, 'active')
        t.step('take', x === 0 ? '0 came, and ok is true: a real 0 that somebody sent.' : `${x} came, and ok is true: somebody sent it.`)
      })
      R.clear().set(0, 1, 0)
      R.set(0, 2, 'false')
      R.role(0, 2, 'active')
      t.step('empty', 'Empty and closed: you get 0 at once, and ok is false. Nobody sent this 0.')
      R.clear()
      t.step('after', 'range over a channel asks for ok by itself, and stops here.')
    }, { snug: true })
  },
}

/* ───────────── Workers ───────────── */

export const workers: Algorithm = {
  id: 'pl-go-ch-workers',
  title: 'Two workers, one line',
  blurb: 'All jobs go into one channel. Whoever is free takes the next one.',
  legend: { active: 'taken now', write: 'finished now' },
  inputs: [{ name: 'xs', label: 'Seconds per job', type: 'array', default: '4, 1, 2, 1', maxLen: 4, hint: '3 or 4 numbers, 1 to 9' }],
  random: () => ({ xs: pick(['4, 1, 2, 1', '1, 5, 1', '3, 3, 2, 1', '2, 4, 1, 3']) }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 3, 4, 1, 9)
    return trace((t) => {
      const J = t.array('j', xs.map((x) => `${x} s`), { label: 'jobs', index: false, capacity: 4 })
      const W = t.array('w', ['–', '–'], { label: '2 workers', index: false })
      const R = t.array('r', [], { label: 'results', index: false, capacity: 4 })
      const free = [0, 0]
      let next = 0
      t.step('start', `${xs.length} jobs stand in the channel, and it is closed. Two workers begin.`)
      const load = (w: number, now: number) => {
        W.set(w, `${xs[next]} s`)
        free[w] = now + xs[next]
        next++
        J.remove(0)
      }
      load(0, 0)
      load(1, 0)
      t.step('take', `Worker A takes the ${xs[0]} s job, worker B the ${xs[1]} s job.`)
      const busy = [true, true]
      let asked = false
      let now = 0
      while (busy[0] || busy[1]) {
        const w = !busy[1] || (busy[0] && free[0] <= free[1]) ? 0 : 1
        now = free[w]
        const name = 'AB'[w]
        if (!asked) {
          asked = true
          t.ask({ q: 'Who takes the next job?', answer: free[0] === free[1] ? 'either of them' : `worker ${name}`, wrong: free[0] === free[1] ? ['always worker A', 'nobody'] : [`worker ${'BA'[w]}`, 'A and B in turn'], why: free[0] === free[1] ? 'Both are free at the same moment.' : `${name} is finished first.` })
        }
        W.clear()
        R.clear()
        R.push(W.get(w) ?? '')
        R.role(R.values().length - 1, 'write')
        if (next < xs.length) {
          load(w, now)
          t.step('next', `After ${now} s, ${name} is finished. It takes the next job: ${xs[next - 1]} s.`)
        } else {
          W.set(w, '–')
          busy[w] = false
          t.step('idle', `After ${now} s, ${name} is finished. There are no more jobs, so its loop ends.`)
        }
      }
      R.clear()
      t.step('after', `All done after ${now} s. The results came in the order in which they were finished.`)
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, handover, buffer, close, workers]
