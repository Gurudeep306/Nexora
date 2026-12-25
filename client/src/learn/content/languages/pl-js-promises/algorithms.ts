import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { oneOf, whole } from '../own'
import { stories } from './stories'

/*
 * Promises: settled once, a function that steps aside at await, an error that
 * falls down a chain, and several jobs at the same time.
 */

const tens = (v: unknown) => {
  const n = whole(v, 10, 50)
  if (n % 10) throw new Error('Type 10, 20, 30, 40 or 50.')
  return n
}

/* ───────────── Settled once ───────────── */

export const settle: Algorithm = {
  id: 'pl-js-pro-settle',
  title: 'A promise is decided once',
  blurb: 'Two timers, two opposite wishes. The first one wins for good.',
  legend: { active: 'now' },
  inputs: [
    { name: 'a', label: 'yes, in ms', type: 'number', default: '20', min: 10, max: 50 },
    { name: 'b', label: 'no, in ms', type: 'number', default: '10', min: 10, max: 50 },
  ],
  random: () => ({ a: String(rint(1, 5) * 10), b: String(rint(1, 5) * 10) }),
  code: {},
  run: (inp) => {
    const a = tens(inp.a)
    const b = tens(inp.b)
    const good = a <= b
    return trace((t) => {
      const G = t.grid('p', [['pending'], ['']], { rowLabels: ['state', 'value'], colLabels: ['p'], dense: true })
      G.role(0, 0, 'active')
      t.step('make', 'A promise is an object for a result that is not here yet. Its state: pending.')
      G.clear()
      t.step('then', 'then hands over two functions: one for success, one for failure. Neither runs now.')
      t.ask({ q: 'What will be printed?', answer: good ? 'got tea' : 'fail: rain', wrong: [good ? 'fail: rain' : 'got tea', 'Both'], why: 'The first timer decides. After that, nothing changes any more.' })
      G.set(0, 0, good ? 'fulfilled' : 'rejected')
      G.set(1, 0, good ? 'tea' : 'rain')
      G.role(0, 0, 'active')
      t.step(good ? 'yes' : 'no', `${Math.min(a, b)} ms: ${good ? 'yes' : 'no'} is called. The promise is settled now.`)
      G.clear()
      G.role(1, 0, 'active')
      t.print(good ? 'got tea' : 'fail: rain')
      t.step(good ? 'got' : 'failed', `The function for ${good ? 'success' : 'failure'} runs and gets the value.`)
      G.clear()
      t.step(good ? 'no' : 'yes', `${a === b ? 'Right after it' : `${Math.max(a, b)} ms`}: ${good ? 'no' : 'yes'} is called. Too late, it changes nothing.`)
    })
  },
}

/* ───────────── await steps aside ───────────── */

const CALLS = ['make()', 'await make()'] as const

export const aside: Algorithm = {
  id: 'pl-js-pro-await',
  title: 'await stops the function, not the program',
  blurb: 'At await, a function steps aside. Whoever called it goes on.',
  legend: { active: 'has the thread' },
  inputs: [{ name: 'how', label: 'In main', type: 'string', default: 'make()', hint: 'make() or await make()' }],
  random: () => ({ how: CALLS[rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const how = oneOf(inp.how, CALLS)
    const waits = how === 'await make()'
    return trace((t) => {
      const G = t.grid('g', [['runs'], ['']], { rowLabels: ['main', 'make'], colLabels: ['state'], dense: true })
      const say = (main: string, make: string, on: number) => {
        G.clear()
        G.set(0, 0, main)
        G.set(1, 0, make)
        if (on >= 0) G.role(on, 0, 'active')
      }
      G.role(0, 0, 'active')
      t.step('call', 'main runs and calls make.')
      say('called it', 'runs', 1)
      t.print('boil')
      t.step('boil', 'An async function begins like any other: at once.')
      t.ask({ q: 'What is printed next?', answer: waits ? 'tea' : 'drink', wrong: [waits ? 'drink' : 'tea'], why: waits ? 'main waits for make, too.' : 'main did not say await, so it goes on.' })
      say('runs', 'waits', 0)
      t.step('wait', 'await: make steps aside, and main gets a promise for the rest.')
      if (waits) {
        say('waits', 'waits', -1)
        t.step('call', 'main says await as well. Now both wait, and the thread is free for others.')
        say('waits', 'runs', 1)
        t.print('tea')
        t.step('tea', 'make goes on where it stopped. At its end, its promise is fulfilled.')
        say('runs', 'done', 0)
        t.print('drink')
        t.step('drink', 'Only now does main go on. This is the order you wanted.')
      } else {
        t.print('drink')
        t.step('drink', 'main does not wait. It drinks before there is any tea.')
        say('done', 'runs', 1)
        t.print('tea')
        t.step('tea', 'make goes on where it stopped. Too late for main.')
      }
    })
  },
}

/* ───────────── An error falls down the chain ───────────── */

export const chain: Algorithm = {
  id: 'pl-js-pro-chain',
  title: 'An error falls to the next catch',
  blurb: 'Every then makes a new promise. An error passes them all until somebody catches it.',
  legend: { active: 'now' },
  inputs: [{ name: 'n', label: 'Start', type: 'number', default: '6', min: 1, max: 99 }],
  random: () => ({ n: String([6, 5, 12, 20, 7, 14, 36][rint(0, 6)]) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 99)
    let v: number | string = n
    let bad = false
    const seen: [string, string, string][] = []
    for (const tag of ['one', 'two']) {
      if (bad) seen.push([tag, 'skipped', ''])
      else if (Number(v) % 2) {
        bad = true
        v = `${v} is odd`
        seen.push([tag, 'error', v])
      } else {
        v = Number(v) / 2
        seen.push([tag, 'ok', String(v)])
      }
    }
    seen.push(['catch', bad ? 'ok' : 'skipped', bad ? String(v) : ''])
    seen.push(['after', 'ok', 'printed'])
    return trace((t) => {
      const G = t.grid('g', [['ok', String(n)], ['', ''], ['', ''], ['', ''], ['', '']], { rowLabels: ['start', 'then', 'then', 'catch', 'then'], colLabels: ['state', 'value'], dense: true })
      G.role(0, 1, 'active')
      t.step('start', `The chain begins with ${n}. Each link gets what the one before gives back.`)
      t.ask({ q: 'What will be printed?', answer: String(v), wrong: [...new Set([String(n / 4), 'Nothing', String(n / 2)])].filter((x) => x !== String(v)).slice(0, 2), why: bad ? 'The error skips each then. catch turns it into a normal value.' : 'Nothing went wrong, so catch is skipped.' })
      seen.forEach(([tag, state, value], i) => {
        G.clear()
        G.set(i + 1, 0, state)
        G.set(i + 1, 1, value)
        G.role(i + 1, state === 'skipped' ? 0 : 1, 'active')
        if (tag === 'after') t.print(String(v))
        t.step(
          tag,
          tag === 'after'
            ? `${bad ? 'After a catch, all is well again. ' : ''}The last link prints what arrives.`
            : state === 'skipped'
              ? tag === 'catch' ? 'No error, so catch is passed by. The value goes on.' : 'There is an error on its way. This then is passed by.'
              : state === 'error' ? 'It throws. The promise of this link is rejected.' : tag === 'catch' ? 'catch takes the error and gives back a text.' : `Even, so half of it goes on: ${value}.`,
        )
      })
    })
  },
}

/* ───────────── all, race, any ───────────── */

const HOW = ['all', 'race', 'any'] as const

export const together: Algorithm = {
  id: 'pl-js-pro-together',
  title: 'When is the whole group done?',
  blurb: 'Two jobs side by side. all, race and any wait for different things.',
  legend: { active: 'decided' },
  inputs: [
    { name: 'how', label: 'Method', type: 'string', default: 'all', hint: 'all, race or any' },
    { name: 'a', label: 'a, in ms', type: 'number', default: '40', min: 10, max: 50 },
    { name: 'b', label: 'b, in ms', type: 'number', default: '20', min: 10, max: 50 },
    { name: 'ok', label: 'Does b succeed?', type: 'string', default: 'true', hint: 'true or false' },
  ],
  random: () => ({ how: HOW[rint(0, 2)], a: String(rint(1, 5) * 10), b: String(rint(1, 5) * 10), ok: String(rint(0, 1) === 1) }),
  code: {},
  run: (inp) => {
    const how = oneOf(inp.how, HOW)
    const a = tens(inp.a)
    const b = tens(inp.b)
    const ok = oneOf(inp.ok, ['true', 'false'] as const) === 'true'
    const bFirst = b < a
    const lead = bFirst ? 'b' : 'a'
    const who = how === 'all' ? (ok ? 'both' : 'b') : how === 'race' ? lead : ok ? lead : 'a'
    const good = who === 'a' || ok
    const at = who === 'both' ? Math.max(a, b) : who === 'a' ? a : b
    return trace((t) => {
      const cols = [0, 10, 20, 30, 40, 50]
      const G = t.grid('g', [cols.map(() => ''), cols.map(() => ''), cols.map(() => '')], { rowLabels: ['a', 'b', how], colLabels: cols.map(String), dense: true })
      const dots = (r: number, ms: number) => cols.forEach((c, i) => c < ms && G.set(r, i, '··'))
      dots(0, a)
      G.set(0, a / 10, 'ok')
      dots(1, b)
      G.set(1, b / 10, ok ? 'ok' : 'no')
      t.step('jobs', `Two jobs start together. a needs ${a} ms, b needs ${b}${ok ? '' : ' and fails'}.`)
      t.ask({ q: `When is ${how} decided?`, answer: `${at} ms`, wrong: [...new Set([a, b, a + b])].filter((x) => x !== at).slice(0, 2).map((x) => `${x} ms`), why: how === 'all' ? (ok ? 'all needs every one of them.' : 'One failure is enough for all to fail.') : how === 'race' ? 'race takes the first one, whatever it brings.' : 'any takes the first success.' })
      dots(2, at)
      t.step('how', { all: 'all wants every result. It gives up at the first failure.', race: 'race wants the first one that is decided, good or bad.', any: 'any wants the first success. It ignores failures.' }[how])
      G.set(2, at / 10, good ? 'ok' : 'no')
      G.role(2, at / 10, 'active')
      t.print(`${good ? 'ok' : 'no'} ${who === 'both' ? "[ 'a', 'b' ]" : who}`)
      t.step(good ? 'ok' : 'no', who === 'both' ? `${at} ms: all are there. The results stand in the order of the list.` : `${at} ms: ${who} decides it.${a === b ? '' : ' The other job is not stopped.'}`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, settle, aside, chain, together]
