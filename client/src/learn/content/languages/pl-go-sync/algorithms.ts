import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { whole } from '../own'
import { stories } from './stories'

/*
 * Waiting on several things (a taxi from two firms), an order that is called
 * off, one key for one account, and a job done once for everybody.
 */

/* ───────────── Whichever comes first ───────────── */

export const select: Algorithm = {
  id: 'pl-go-sy-select',
  title: 'Two taxis on their way',
  blurb: 'select waits on several channels at once and goes on with the first one that is ready.',
  legend: { active: 'came now' },
  inputs: [
    { name: 'a', label: 'Red comes after', type: 'number', default: '3', min: 1, max: 5 },
    { name: 'b', label: 'Blue comes after', type: 'number', default: '1', min: 1, max: 5 },
  ],
  random: () => ({ a: String(rint(1, 5)), b: String(rint(1, 5)) }),
  code: {},
  run: (inp) => {
    const a = whole(inp.a, 1, 5)
    const b = whole(inp.b, 1, 5)
    return trace((t) => {
      const G = t.grid('g', [['red', '–'], ['blue', '–']], { rowLabels: ['', ''], colLabels: ['taxi', 'came'] })
      const M = t.grid('m', [[0, 'call']], { rowLabels: [''], colLabels: ['minute', 'you'] })
      t.step('start', 'You call two taxi firms, red and blue. You do not know who will be faster.')
      M.set(0, 1, 'wait')
      t.step('wait', 'select waits for both at the same time. It does not matter which one you wrote first.')
      const both = a === b
      const first = a <= b ? 0 : 1
      const names = ['red', 'blue']
      const mins = [a, b]
      const m = (n: number) => `${n} minute${n === 1 ? '' : 's'}`
      t.ask(
        both
          ? { q: 'Both come in the same minute. Which one is taken?', answer: 'either: Go picks one', wrong: ['always red, it is first', 'both at once'], why: 'If several are ready, select picks one at random.' }
          : { q: `Red needs ${m(a)}, blue ${m(b)}. Who is taken?`, answer: names[first], wrong: [names[1 - first], 'nobody, until both came'], why: 'The first one that is ready wins.' },
      )
      const come = (w: number) => {
        G.clear().set(w, 1, 'yes')
        G.role(w, 1, 'active')
        M.set(0, 0, mins[w])
        t.print(names[w])
      }
      come(first)
      M.set(0, 1, 'go on')
      t.step(names[first], both ? `Both are ready. select picks one of them, this time ${names[first]}.` : `Minute ${mins[first]}: ${names[first]} is here. Only its case runs, and select is over.`)
      G.clear()
      M.set(0, 1, 'wait')
      t.step('again', 'One select takes one value. The loop comes round and waits again.')
      come(1 - first)
      M.set(0, 1, 'go on')
      t.step(names[1 - first], both ? `Now it is the turn of ${names[1 - first]}.` : `Minute ${mins[1 - first]}: now ${names[1 - first]} is here too.`)
      G.clear()
      M.set(0, 1, 'done')
      t.step('after', `Two rounds took ${m(Math.max(a, b))}, not ${a + b}: both waits ran side by side.`)
    }, { snug: true })
  },
}

/* ───────────── An order with a time limit ───────────── */

export const context: Algorithm = {
  id: 'pl-go-sy-context',
  title: 'An order with a time limit',
  blurb: 'A context goes along with the work. When the time is up, everybody who holds it can see that.',
  legend: { active: 'happens now' },
  inputs: [
    { name: 'limit', label: 'You wait at most', type: 'number', default: '2', min: 1, max: 5 },
    { name: 'work', label: 'Cooking takes', type: 'number', default: '4', min: 1, max: 6 },
  ],
  random: () => ({ limit: String(rint(1, 5)), work: String(rint(1, 6)) }),
  code: {},
  run: (inp) => {
    const limit = whole(inp.limit, 1, 5)
    const work = whole(inp.work, 1, 6)
    return trace((t) => {
      const T = t.grid('t', [[0, 'open']], { rowLabels: [''], colLabels: ['minute', 'ctx'] })
      const G = t.grid('g', [['wait'], ['cooks']], { rowLabels: ['you', 'cook'], colLabels: ['does'] })
      t.step('start', `You order food and wait ${limit} minute${limit === 1 ? '' : 's'} at most. The cook gets the same ctx.`)
      t.step('wait', 'You wait for one of two things: the food, or the end of ctx.')
      const early = work < limit
      const both = work === limit
      t.ask({
        q: `The limit is ${limit}, cooking takes ${work}. What comes first?`,
        answer: both ? 'both at once' : early ? 'the food' : 'the end of ctx',
        wrong: both ? ['the food', 'the end of ctx'] : [early ? 'the end of ctx' : 'the food', 'you wait for both'],
        why: both ? 'Then select may take either.' : early ? 'The food is ready before the time is up.' : 'The time is up before the food is ready.',
      })
      T.set(0, 0, Math.min(limit, work))
      if (work <= limit) {
        G.set(1, 0, 'is done')
        G.set(0, 0, 'eat')
        G.role(0, 0, 'active')
        t.print('food')
        t.step('food', `Minute ${work}: the food is here${both ? ', and select took this case' : ', in time'}.`)
        G.clear()
        T.set(0, 1, 'canceled')
        t.step('after', 'cancel() runs at the end. It frees the timer, which nobody needs any more.')
      } else {
        T.set(0, 1, 'closed')
        T.role(0, 1, 'active')
        t.step('late', `Minute ${limit}: the time is up. The channel ctx.Done() closes, so everyone who holds ctx sees it.`)
        T.clear()
        G.set(0, 0, 'leave')
        t.print('too late')
        t.step('go', 'Your select takes the second case. ctx.Err() says why: deadline exceeded.')
        G.set(1, 0, 'stops')
        G.role(1, 0, 'active')
        t.step('stop', 'The cook looks at the same ctx and stops too. Nobody cooks for a guest who has left.')
        G.clear()
        t.step('after', 'Go forces nobody to stop. The cook stopped because it looked at ctx.')
      }
    }, { snug: true })
  },
}

/* ───────────── One key ───────────── */

export const mutex: Algorithm = {
  id: 'pl-go-sy-mutex',
  title: 'One account, two cards',
  blurb: 'Only one goroutine can hold the lock. The other one waits, and then sees the new balance.',
  legend: { active: 'happens now' },
  inputs: [{ name: 'n', label: 'Each wants to pay', type: 'number', default: '80', min: 10, max: 100 }],
  random: () => ({ n: String(rint(1, 10) * 10) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 10, 100)
    return trace((t) => {
      let bal = 100
      const B = t.grid('b', [[bal, 'free']], { rowLabels: [''], colLabels: ['balance', 'lock'] })
      const G = t.grid('g', [['comes', '–'], ['comes', '–']], { rowLabels: ['Asha', 'Ravi'], colLabels: ['does', 'paid'] })
      t.step('start', `Asha and Ravi share 100 rupees. Both want to pay ${n} at the same moment.`)
      B.set(0, 1, 'Asha')
      G.set(0, 0, 'checks')
      t.step('lock', 'Asha gets the lock. From here to Unlock, she is alone with the balance.')
      G.set(1, 0, 'waits')
      t.step('wait', 'Ravi wants the lock too. It is taken, so he stands still at this line.')
      bal -= n
      B.set(0, 0, bal)
      G.set(0, 1, 'yes')
      G.role(0, 1, 'active')
      t.step('take', `100 is enough. The balance is now ${bal}.`)
      G.clear().set(0, 0, 'done')
      B.set(0, 1, 'Ravi')
      G.set(1, 0, 'checks')
      t.step('unlock', 'Asha gives the lock back, and Ravi gets it at once.')
      const ok = bal >= n
      t.ask({ q: 'Which balance does Ravi see?', answer: String(bal), wrong: bal === 0 ? ['100', String(n + 1)] : ['100', '0'], why: 'He could not look before Asha was finished.' })
      if (ok) {
        bal -= n
        B.set(0, 0, bal)
      }
      G.set(1, 1, ok ? 'yes' : 'no')
      G.role(1, 1, 'active')
      t.step(ok ? 'take' : 'no', ok ? `He sees ${bal + n}. It is enough, and ${bal} is left.` : `He sees ${bal}. That is less than ${n}, so he may not pay.`)
      G.clear().set(1, 0, 'done')
      B.set(0, 1, 'free')
      t.step('after', ok ? 'Both have paid, and the balance is right.' : 'Without the lock, both could have seen 100, and both would have paid.')
    }, { snug: true })
  },
}

/* ───────────── Once ───────────── */

export const once: Algorithm = {
  id: 'pl-go-sy-once',
  title: 'Who switches on the oven?',
  blurb: 'The first caller does the work. All the others wait for it and get the same result.',
  legend: { active: 'happens now' },
  inputs: [{ name: 'n', label: 'Cooks', type: 'number', default: '3', min: 2, max: 4 }],
  random: () => ({ n: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 2, 4)
    return trace((t) => {
      const O = t.grid('o', [['cold', 0]], { rowLabels: [''], colLabels: ['oven', 'heated'] })
      const G = t.array('g', Array(n).fill('–') as string[], { label: 'cooks' })
      t.step('start', `${n} cooks share one oven. It is cold, and heating it takes long.`)
      O.set(0, 0, 'heats')
      G.set(0, 'heats')
      G.role(0, 'active')
      t.step('first', 'Cook 0 is the first to need it, so cook 0 runs the function.')
      G.clear()
      for (let i = 1; i < n; i++) G.set(i, 'waits')
      t.step('others', n > 2 ? 'The others need it as well. They wait, because somebody is heating it already.' : 'Cook 1 needs it as well, and waits, because somebody is heating it already.')
      t.ask({ q: 'How often is the oven heated in the end?', answer: '1 time', wrong: [`${n} times`, `${n + 1} times`], why: 'Only the first call runs the function.' })
      O.set(0, 0, 'hot')
      O.set(0, 1, 1)
      O.role(0, 0, 'active')
      t.step('hot', 'It is hot. The function returns, and its result is kept.')
      O.clear()
      for (let i = 0; i < n; i++) G.set(i, 'bakes')
      t.step('all', 'Now everyone goes on, with the same result.')
      t.step('after', 'Whoever comes later gets the kept result at once. The function never runs again.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, select, context, mutex, once]
