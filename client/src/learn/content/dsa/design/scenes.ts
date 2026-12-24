import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../scene'
import { whole } from '../story'

/* Design — one everyday scene per lesson: the problem, played on real values. */

const balance = scene({
  id: 'des-scene-balance',
  title: 'How much is in the account? Add up everything, or keep one number',
  blurb: 'The same payments and the same two questions, answered in two ways.',
  legend: { active: 'happens now', window: 'read again for the answer' },
  plan: `
every payment is written into the book         // @pay
  and one number, the balance, is kept ready
question, with the book only: add up all lines // @replay
question, with the balance: read one number    // @read`,
  run: () =>
    trace((t) => {
      const B = t.array('B', [], { label: 'the book of payments' })
      const V = t.map('V', { label: 'kept ready' })
      let sum = 0
      let replay = 0
      let ready = 0
      const pay = (x: number) => {
        B.range([])
        B.clear()
        B.push(x > 0 ? `+${x}` : `−${-x}`)
        B.role(B.length - 1, 'active')
        sum += x
        V.set('balance', sum)
        t.step('pay', `${x > 0 ? `${x} comes in` : `${-x} goes out`}. The book gets a line, and the balance becomes ${sum}.`, { 'reads, book': replay, 'reads, balance': ready })
      }
      const ask = () => {
        B.clear()
        B.range([{ from: 0, to: B.length - 1, role: 'window' }])
        replay += B.length
        t.step('replay', `"How much is there?" With the book alone, all ${B.length} lines are added up again: ${sum}.`, { 'reads, book': replay, 'reads, balance': ready })
        B.range([])
        ready++
        V.mark('balance', 'active')
        t.step('read', `With the balance kept ready, one look gives ${sum}.`, { 'reads, book': replay, 'reads, balance': ready })
        V.clear()
      }
      ;[50, 30, -20].forEach(pay)
      ask()
      ;[100, -40].forEach(pay)
      ask()
    }),
})

const tea = scene({
  id: 'des-scene-tea',
  title: 'The tea stall: why the last hour is a bad judge',
  blurb: 'A shelf for 3 things. Tea is asked for all day; three guests want something rare.',
  legend: { active: 'asked for now', compare: 'has to go', done: 'stays' },
  plan: `
LAST USE: the one untouched longest must go    // @order
  one rare wish after another pushes tea out   // @out
COUNT: note how often each thing was asked for // @count
  the smallest count must go                   // @least
  tea stays                                    // @stay`,
  run: () =>
    trace((t) => {
      const A = t.array('A', ['milk', 'rusk', 'tea'], { label: 'shelf, last used on the right' })
      A.role(2, 'done')
      t.step('order', 'Tea was asked for 9 times today, and just now again. It stands on the right, the safest place.')
      for (const x of ['jam', 'kiwi', 'fig']) {
        A.clear()
        const out = String(A.get(0))
        A.remove(0)
        A.push(x)
        A.role(2, 'active')
        t.step('out', `One guest wants ${x}. The shelf is full, so ${out} on the left goes.${out === 'tea' ? ' The next guest asks for tea, and there is none.' : ''}`)
      }
      t.drop(A)
      const M = t.map('M', { label: 'on the shelf → times asked' })
      M.set('tea', 9)
      M.set('milk', 4)
      M.set('rusk', 2)
      t.step('count', 'The same shelf again. This time a note beside each thing says how often it was asked for.')
      let weakest = 'rusk'
      for (const x of ['jam', 'kiwi', 'fig']) {
        M.clear()
        M.mark(weakest, 'compare')
        t.step('least', `A guest wants ${x}. Who goes? The smallest count: ${weakest} with ${M.get(weakest)}.`)
        M.delete(weakest)
        M.clear()
        M.set(x, 1)
        weakest = x
      }
      M.clear()
      M.mark('tea', 'done')
      t.step('stay', 'The rare wishes only pushed out each other. Tea and milk are still there. The new question is how to find the smallest count without reading them all.')
    }),
})

const log = scene({
  id: 'des-scene-log',
  title: 'Find the first error: a photocopy or a bookmark?',
  blurb: 'A log of 8 lines. Count how many lines are read, and how many are kept.',
  legend: { active: 'read now', window: 'read and kept' },
  inputs: [{ name: 'at', label: 'The error is in line', type: 'number', default: '3', min: 1, max: 8, hint: '1 to 8' }],
  random: () => ({ at: String(rint(1, 8)) }),
  plan: `
PHOTOCOPY: read and keep every line, then look // @copy
BOOKMARK: remember only the next line number   // @open
  asked for a line: read it, move the bookmark // @next
  it is the error: stop reading                // @stop`,
  run: ({ at }) => {
    const e = whole(at, 1, 8, 'a line')
    return trace((t) => {
      const A = t.array('A', Array.from({ length: 8 }, (_, i) => (i + 1 === e ? 'ERR' : 'ok')), { label: 'the log' })
      A.range([{ from: 0, to: 7, role: 'window' }])
      t.step('copy', `The photocopy reads and keeps all 8 lines first. With 50 million lines the memory may be full before the search begins.`, { read: 8, kept: 8 })
      A.range([])
      A.ptr('next', 0)
      t.step('open', 'The bookmark: nothing is read yet. We only remember where the next line is.', { read: 0, kept: 1 })
      for (let i = 0; i < e; i++) {
        A.clear().role(i, 'active')
        A.ptr('next', i + 1 < 8 ? i + 1 : null)
        t.step(i === e - 1 ? 'stop' : 'next', i === e - 1 ? `Line ${e} is the error. Stop here: ${count(e, 'line')} read, and never more than the bookmark kept.` : `Line ${i + 1} is fine. The bookmark moves on by one.`, { read: i + 1, kept: 1 })
      }
    })
  },
})

const coats = scene({
  id: 'des-scene-coats',
  title: 'A cloakroom with 5 hooks: the number says which hook',
  blurb: 'Each guest’s ticket number, divided by 5, leaves a remainder. That is the hook.',
  legend: { active: 'hung up now', compare: 'looked at', done: 'your coat' },
  inputs: [{ name: 'q', label: 'Which ticket comes back?', type: 'number', default: '32', hint: '14, 7, 20, 32 or 11' }],
  random: () => ({ q: String([14, 7, 20, 32, 11][rint(0, 4)]) }),
  plan: `
hook ← ticket mod 5                            // @hang
two coats on one hook: they hang side by side  // @clash
to fetch: calculate the hook again             // @go
  look only at the coats on that hook          // @look
  this is the one                              // @found`,
  run: ({ q }) => {
    const all = [14, 7, 20, 32, 11]
    const want = Number(q)
    if (!all.includes(want)) throw new Error('Choose one of the tickets: 14, 7, 20, 32 or 11.')
    return trace((t) => {
      const H = t.hash('H', 5, { label: 'hooks 0 to 4' })
      const on: number[][] = [[], [], [], [], []]
      for (const x of all) {
        H.clear()
        const b = x % 5
        const i = H.insert(b, x)
        H.role(b, i, 'active')
        t.step(on[b].length ? 'clash' : 'hang', on[b].length ? `Ticket ${x}: ${x} mod 5 = ${b} again. Hook ${b} already holds ${on[b].join(' and ')}, so the coat hangs beside it.` : `Ticket ${x}: ${x} mod 5 = ${b}. The coat goes on hook ${b}.`)
        on[b].push(x)
      }
      H.clear()
      const b = want % 5
      t.step('go', `The guest with ticket ${want} comes back. Nobody searches five hooks: ${want} mod 5 = ${b}, so go to hook ${b}.`)
      for (let i = 0; i < on[b].length; i++) {
        H.clear()
        const hit = on[b][i] === want
        H.role(b, i, hit ? 'done' : 'compare')
        t.step(hit ? 'found' : 'look', hit ? `${want}. Found after ${count(i + 1, 'look')}. The other four hooks were never touched.` : `The first coat there is ${on[b][i]}. Not this one, look at the next.`)
      }
    })
  },
})

const door = scene({
  id: 'des-scene-door',
  title: 'Three tries a minute, and six in five seconds',
  blurb: 'Someone tries passwords just before and just after the full minute.',
  legend: { active: 'arrives now', removed: 'refused', done: 'allowed' },
  plan: `
CLOCK MINUTES: count, start from 0 at second 60 // @minute
  after the reset three more are allowed       // @reset
LOOK BACK 60 SECONDS from each try             // @window
  fewer than 3 in that time: allow             // @allow
  otherwise: refuse                            // @refuse`,
  run: () =>
    trace((t) => {
      const at = [57, 58, 59, 60, 61, 62]
      const A = t.array('A', at, { label: 'second of each try' })
      for (let i = 0; i < 3; i++) A.role(i, 'done')
      t.step('minute', 'The rule: at most 3 tries in each clock minute. Seconds 57, 58 and 59 are allowed.', { allowed: 3 })
      for (let i = 3; i < 6; i++) A.role(i, 'done')
      t.step('reset', 'At second 60 the counter starts again from 0, so three more are allowed. Six tries in five seconds: double of what we wanted.', { allowed: 6 })
      A.clear()
      const Q = t.queue('Q', 'allowed in the last 60 seconds')
      t.step('window', 'Now remember the times of the allowed tries, and look back from each new one.', { allowed: 0 })
      let ok = 0
      const res: boolean[] = []
      at.forEach((s, i) => {
        A.clear()
        res.forEach((r, j) => {
          if (r) A.role(j, 'done')
        })
        const yes = Q.length < 3
        res.push(yes)
        if (yes) {
          ok++
          A.role(i, 'active')
          Q.push(s)
          t.step('allow', `Second ${s}: ${ok - 1} in the last 60 seconds, so it is allowed and remembered.`, { allowed: ok })
        } else {
          A.role(i, 'removed')
          t.step('refuse', `Second ${s}: three tries are still younger than 60 seconds. Refused. The first of them expires at second 117.`, { allowed: ok })
        }
      })
    }),
})

const podium = scene({
  id: 'des-scene-podium',
  title: 'Show the best 3 while scores keep coming in',
  blurb: 'A new score needs to beat only one player: the weakest on the podium.',
  legend: { active: 'the new score', compare: 'the weakest on the podium' },
  inputs: [{ name: 's', label: 'Scores in the order they arrive', type: 'array', default: '50 20 70 40 90 30 60', maxLen: 9, min: 0, max: 99 }],
  random: () => ({ s: Array.from({ length: 7 }, () => rint(10, 99)).join(' ') }),
  plan: `
the podium has 3 places
  a place is free: step up                     // @free
  is the new score higher than the weakest?    // @ask
    yes: the weakest leaves                    // @swap
    no: nothing changes                        // @no`,
  run: ({ s }) => {
    const v = s as number[]
    if (v.length < 4) throw new Error('Give at least four scores.')
    return trace((t) => {
      const A = t.array('A', v, { label: 'scores as they arrive' })
      const P = t.array('P', [], { label: 'the podium' })
      let asks = 0
      v.forEach((x, i) => {
        A.clear().role(i, 'active')
        P.clear()
        if (P.length < 3) {
          P.push(x)
          t.step('free', `${x} arrives. There is still a free place.`, { comparisons: asks })
          return
        }
        const vals = P.values() as number[]
        const w = vals.indexOf(Math.min(...vals))
        P.role(w, 'compare')
        asks++
        if (x > vals[w]) {
          t.step('ask', `${x} arrives. The weakest on the podium is ${vals[w]}, and ${x} is higher.`, { comparisons: asks })
          P.set(w, x)
          P.clear()
          t.step('swap', `${vals[w]} leaves and ${x} takes the place. Nobody else was asked.`, { comparisons: asks })
        } else t.step('no', `${x} arrives, but the weakest on the podium has ${vals[w]}. Nothing changes.`, { comparisons: asks })
      })
    })
  },
})

export const scenes = [balance, tea, log, coats, door, podium]
