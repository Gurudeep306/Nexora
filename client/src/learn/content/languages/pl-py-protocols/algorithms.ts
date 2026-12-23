import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Interfaces: only the method counts, an abstract class that refuses too early
 * objects, and the check that needs no parent at all.
 */

const pick = (v: unknown, all: string[], d: string) => {
  const x = String(v ?? '').trim().toLowerCase()
  return all.includes(x) ? x : d
}

/* ───────────── Only the method counts ───────────── */

export const duck: Algorithm = {
  id: 'pl-py-pro-duck',
  title: 'Can you speak?',
  blurb: 'Python does not ask what an object is. It asks only whether the method is there.',
  legend: { active: 'asked now', found: 'has it', removed: 'does not have it' },
  inputs: [{ name: 'a', label: 'Things', type: 'text', default: 'Duck Robot Stone', hint: 'Duck, Robot, Radio or Stone' }],
  random: () => ({ a: ['Duck Robot Stone', 'Radio Duck Stone', 'Robot Stone Duck', 'Duck Radio Robot'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const says: Record<string, string> = { Duck: 'Quack', Robot: 'Beep', Radio: 'Lala', Stone: '' }
    let a = String(inp.a ?? '').split(/[\s,]+/).map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).filter((x) => x in says).slice(0, 4)
    if (!a.length) a = ['Duck', 'Robot', 'Stone']
    return trace((t) => {
      const G = t.grid('g', a.map((x) => [x, says[x] ? 'yes' : 'no', '']), { colLabels: ['class', 'speak?', 'result'], label: 'three classes with no common parent' })
      t.step('start', 'These classes have nothing to do with each other.')
      const at = a.findIndex((x, i) => i > 0 && x !== 'Duck')
      for (let i = 0; i < a.length; i++) {
        const x = a[i]
        G.clear()
        if (i === Math.max(at, 0)) t.ask({ q: `${x} is no Duck. Does x.speak() work?`, answer: says[x] ? 'Yes' : 'No: AttributeError', wrong: [says[x] ? 'No: AttributeError' : 'Yes'], why: 'Only one thing counts: is there a method called speak?' })
        G.role(i, 0, 'active')
        t.step('ask', `x is a ${x}. Python looks for speak, and for nothing else.`)
        G.clear()
        G.set(i, 2, says[x] || 'error')
        G.role(i, 1, says[x] ? 'found' : 'removed')
        t.print(says[x] || 'AttributeError')
        t.step(says[x] ? 'yes' : 'no', says[x] ? `It is there, so it runs: ${says[x]}.` : `A ${x} has no speak: AttributeError. The program would stop here.`)
        if (!says[x]) break
      }
      G.clear()
      t.step('after', 'If it walks like a duck and quacks like a duck, it is good enough. Duck typing.')
    })
  },
}

/* ───────────── An abstract class ───────────── */

export const abc: Algorithm = {
  id: 'pl-py-pro-abc',
  title: 'Nothing half finished',
  blurb: 'An abstract class lists what a child must have. If something is missing, no object is made.',
  legend: { active: 'checked now', found: 'written', removed: 'missing', done: 'given by the parent' },
  inputs: [{ name: 'm', label: 'Methods of the child', type: 'text', default: 'pay', hint: 'pay, refund or both' }],
  random: () => ({ m: ['pay', 'pay refund', 'refund', 'pay refund'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const need = ['pay', 'refund']
    const got = String(inp.m ?? '').toLowerCase().split(/[\s,]+/).filter((x) => need.includes(x))
    const miss = need.filter((x) => !got.includes(x))
    return trace((t) => {
      const G = t.grid('g', [['must', '–'], ['must', '–'], ['written', 'inherited']], { rowLabels: ['pay', 'refund', 'receipt'], colLabels: ['Payment', 'Upi'] })
      G.role(2, 0, 'done')
      t.step('start', 'Payment demands two methods. The third one, receipt, it gives to all.')
      need.forEach((x, i) => {
        G.clear()
        G.set(i, 1, got.includes(x) ? 'written' : 'missing')
        G.role(i, 1, got.includes(x) ? 'found' : 'removed')
        t.step('check', got.includes(x) ? `Upi has written ${x}.` : `Upi has no ${x}. The demand of the parent stays open.`)
      })
      t.ask({ q: 'What does Upi() do?', answer: miss.length ? 'TypeError' : 'It makes an object', wrong: [miss.length ? 'It makes an object' : 'TypeError'], why: miss.length ? 'With an open demand, no object is made.' : 'All demands are met.' })
      G.clear()
      if (miss.length) {
        miss.forEach((x) => G.role(need.indexOf(x), 1, 'dim'))
        t.print('TypeError')
        t.step('refuse', `Upi() stops with an error that names ${miss.join(' and ')}. Not later, when somebody needs it.`)
      } else {
        G.role(2, 1, 'done')
        t.print('ok')
        t.step('make', 'Everything is there. The object is made, and it has receipt for free.')
      }
      G.clear()
      t.step('after', 'So whoever gets a Payment can be sure that both methods work.')
    })
  },
}

/* ───────────── A protocol ───────────── */

export const proto: Algorithm = {
  id: 'pl-py-pro-proto',
  title: 'The shape decides',
  blurb: 'A Protocol says what is needed. A class fits if it has it, without knowing the Protocol.',
  legend: { active: 'compared now', found: 'fits', removed: 'does not fit' },
  inputs: [{ name: 'r', label: 'close returns', type: 'text', default: 'int', hint: 'None or int' }],
  random: () => ({ r: ['None', 'int'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const r = pick(inp.r, ['none', 'int'], 'int') === 'none' ? 'None' : 'int'
    return trace((t) => {
      const rows = [
        { n: 'File', c: 'close() → None', ok: true, why: 'File has close, and it gives None back. It fits.' },
        { n: 'Door', c: `close() → ${r}`, ok: r === 'None', why: r === 'None' ? 'Door has it, too. It fits, though it is no file.' : 'Door has a close, but it gives back an int. That does not fit.' },
        { n: 'Song', c: 'play()', ok: false, why: 'Song has no close at all.' },
      ]
      const G = t.grid('g', rows.map((x) => [x.c, '?']), { rowLabels: rows.map((x) => x.n), colLabels: ['what it has', 'fits?'], label: 'Closes needs: close() → None' })
      t.step('start', 'No class here says that it belongs to Closes. None even knows it.')
      rows.forEach((x, i) => {
        if (i === 1) t.ask({ q: 'Door is no file. May it go into shut?', answer: r === 'None' ? 'Yes' : 'No', wrong: [r === 'None' ? 'No' : 'Yes'], why: x.why })
        G.clear()
        G.role(i, 0, 'active')
        G.set(i, 1, x.ok ? 'yes' : 'no')
        G.role(i, 1, x.ok ? 'found' : 'removed')
        t.step('check', x.why)
      })
      G.clear()
      t.step('after', 'The type checker does all this before the program runs. Python itself does not check it.')
    })
  },
}

export const algorithms: Algorithm[] = [duck, abc, proto]
