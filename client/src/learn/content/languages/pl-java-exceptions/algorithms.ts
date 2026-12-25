import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { exact } from '../javaInput'
import { oneOf } from '../own'
import { stories } from './stories'

/*
 * Exceptions in Java: which ones you must deal with, how one travels up the
 * calls, resources that close themselves, and when finally runs.
 */

/* ───────────── Checked or not ───────────── */

const FAMILY: Record<string, string[]> = {
  FileNotFoundException: ['FileNotFoundException', 'IOException', 'Exception', 'Throwable'],
  NumberFormatException: ['NumberFormatException', 'IllegalArgumentExc.', 'RuntimeException'],
  NullPointerException: ['NullPointerException', 'RuntimeException'],
  InterruptedException: ['InterruptedException', 'Exception', 'Throwable'],
  StackOverflowError: ['StackOverflowError', 'VirtualMachineError', 'Error'],
}

export const family: Algorithm = {
  id: 'pl-java-ex-family',
  title: 'Must you deal with it?',
  blurb: 'Climb from the exception to its parents. If you meet RuntimeException or Error, it is unchecked.',
  legend: { active: 'looked at', found: 'here it is decided' },
  inputs: [{ name: 's', label: 'Exception', type: 'string', default: 'FileNotFoundException', hint: Object.keys(FAMILY).slice(1).join(', ') }],
  random: () => ({ s: Object.keys(FAMILY)[rint(0, 4)] }),
  code: {},
  run: (inp: Inputs) => {
    const name = exact(inp.s, Object.keys(FAMILY))
    const up = FAMILY[name]
    const free = ['RuntimeException', 'Error'].includes(up[up.length - 1])
    return trace((t) => {
      const G = t.grid('g', up.map((x, i) => [i ? '' : x]))
      t.step('start', 'Somewhere below, this one may be thrown.')
      t.ask({ q: 'Does the compiler force you to deal with it?', answer: free ? 'No' : 'Yes', wrong: [free ? 'Yes' : 'No'], why: free ? 'It is an unchecked one.' : 'It is a checked one: catch it, or write throws.' })
      for (let i = 1; i < up.length; i++) {
        const end = i === up.length - 1
        G.clear().set(i, 0, up[i])
        G.role(i, 0, end ? 'found' : 'active')
        t.step(end && free ? 'free' : 'up', end ? (free ? `${up[i]}: this whole branch is unchecked.` : 'The top, and we met neither of the two: it is checked.') : `It extends ${up[i]}. Go on.`)
      }
      G.clear()
      t.step(free ? 'free' : 'after', free ? (up[up.length - 1] === 'Error' ? 'An Error is trouble in the JVM. There is little you could do.' : 'Mostly a mistake in the program. Mend it rather than catch it.') : 'Bad luck from outside: a missing file, a broken line. Even a good program meets it.')
    })
  },
}

/* ───────────── Up through the calls ───────────── */

const CALLS = ['main', 'load', 'read']

export const travel: Algorithm = {
  id: 'pl-java-ex-travel',
  title: 'Up, until someone catches it',
  blurb: 'main calls load, load calls read. In read, something goes wrong.',
  legend: { active: 'the exception is here', found: 'caught', dim: 'over' },
  inputs: [{ name: 's', label: 'catch is in', type: 'string', default: 'main', hint: 'main, load, read or none' }],
  random: () => ({ s: ['main', 'load', 'read', 'none'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const at = CALLS.indexOf(oneOf(inp.s, [...CALLS, 'none']))
    return trace((t) => {
      const G = t.grid('g', CALLS.map((c, i) => [`${c}()`, i === at ? 'catch' : 'none']), { colLabels: ['call', 'has a catch?'] })
      t.step('start', 'Three calls are open. read is the last one.')
      G.role(2, 0, 'active')
      t.step('throw', 'read throws. The rest of read is skipped.')
      t.ask({ q: 'Who will catch it?', answer: at < 0 ? 'Nobody' : CALLS[at], wrong: ['main', 'read', 'Nobody'].filter((x) => x !== (at < 0 ? 'Nobody' : CALLS[at])).slice(0, 2), why: at < 0 ? 'Nobody has a catch.' : 'It goes up to the nearest catch.' })
      for (let i = 2; i > at; i--) {
        G.clear()
        for (let k = i; k < 3; k++) G.role(k, 0, 'dim')
        if (i > 0) G.role(i - 1, 0, 'active')
        t.step(i === 2 ? 'load' : 'main', i > 0 ? `No catch in ${CALLS[i]}: it ends at once. On to ${CALLS[i - 1]}.` : 'None in main either. The program ends with a stack trace.')
      }
      if (at >= 0) {
        G.clear()
        for (let k = at + 1; k < 3; k++) G.role(k, 0, 'dim')
        G.role(at, 1, 'found')
        t.step(['main', 'load', 'throw'][at], `${CALLS[at]} catches it. From here, all goes on as usual.`)
      }
      t.step('after', 'throws warns the caller: this may come out of me.')
    })
  },
}

/* ───────────── Closed in reverse ───────────── */

export const closing: Algorithm = {
  id: 'pl-java-ex-closing',
  title: 'Opened first, closed last',
  blurb: 'What you open in the brackets of try is closed for you, whatever happens.',
  legend: { active: 'now', removed: 'goes wrong' },
  inputs: [{ name: 's', label: 'copy()', type: 'string', default: 'fails', hint: 'works, or fails' }],
  random: () => ({ s: rint(0, 1) ? 'works' : 'fails' }),
  code: {},
  run: (inp: Inputs) => {
    const bad = oneOf(inp.s, ['works', 'fails']) === 'fails'
    return trace((t) => {
      const G = t.grid('g', [['in', ''], ['out', ''], ['copy()', '']])
      const put = (r: number, v: string, role: 'active' | 'removed' = 'active') => {
        G.clear().set(r, 1, v)
        G.role(r, 1, role)
      }
      put(0, 'open')
      t.step('in', 'The first file is opened.')
      put(1, 'open')
      t.step('out', 'Then the second.')
      put(2, bad ? 'fails' : 'done', bad ? 'removed' : 'active')
      t.step('copy', bad ? 'An exception, in the middle of the work.' : 'The work is done.')
      t.ask({ q: 'What is closed first?', answer: 'out', wrong: ['in', ...(bad ? ['Neither'] : [])], why: 'The last one opened may still need the first.' })
      put(1, 'closed')
      t.step('close', 'out is closed. You never wrote that.')
      put(0, 'closed')
      t.step('close', 'Then in.')
      G.clear()
      t.step('after', bad ? 'Only now does the exception go on, to a catch.' : 'Both are closed, and all goes on.')
    })
  },
}

/* ───────────── finally ───────────── */

export const lastly: Algorithm = {
  id: 'pl-java-ex-finally',
  title: 'finally always gets its turn',
  blurb: 'Whichever way you leave try, you have to pass through finally.',
  legend: { active: 'runs now', removed: 'thrown here', dim: 'skipped' },
  inputs: [{ name: 's', label: 'work()', type: 'string', default: 'throws IOException', hint: 'is fine, throws IOException, or throws another' }],
  random: () => ({ s: ['is fine', 'throws IOException', 'throws another'][rint(0, 2)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = oneOf(inp.s, ['is fine', 'throws IOException', 'throws another'])
    const how = s === 'throws IOException' ? 'caught' : s === 'throws another' ? 'lost' : 'fine'
    return trace((t) => {
      const G = t.grid('g', [['work()', ''], ['catch', ''], ['finally', ''], ['next()', '']])
      const put = (r: number, v: string, role: 'active' | 'removed' | 'dim' = 'active') => {
        G.keep('dim').set(r, 1, v)
        G.role(r, 1, role)
      }
      put(0, how === 'fine' ? 'runs' : 'throws', how === 'fine' ? 'active' : 'removed')
      t.step('work', how === 'fine' ? 'work() ends well.' : how === 'caught' ? 'work() throws an IOException.' : 'work() throws, but not an IOException.')
      put(1, how === 'caught' ? 'runs' : 'skipped', how === 'caught' ? 'active' : 'dim')
      t.step('catch', how === 'caught' ? 'It fits: the catch runs.' : how === 'fine' ? 'Nothing to catch.' : 'It does not fit.')
      t.ask({ q: how === 'lost' ? 'Does finally run now?' : 'Will next() run in the end?', answer: 'Yes', wrong: ['No'], why: how === 'lost' ? 'finally runs, caught or not.' : 'After finally, all goes on as usual.' })
      put(2, 'runs')
      t.step('finally', 'finally runs.')
      put(3, how === 'lost' ? 'skipped' : 'runs', how === 'lost' ? 'dim' : 'active')
      t.step('next', how === 'lost' ? 'The exception is still on its way up. next() never runs.' : 'And on it goes.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, family, travel, closing, lastly]
