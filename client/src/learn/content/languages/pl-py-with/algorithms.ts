import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * with: the door that always closes, what __exit__ does with an error, and a
 * generator cut in two halves by one yield.
 */

const pick = (v: unknown, all: string[], d: string) => {
  const x = String(v ?? '').trim().toLowerCase()
  return all.includes(x) ? x : d
}

/* ───────────── In, body, out ───────────── */

export const door: Algorithm = {
  id: 'pl-py-wit-door',
  title: 'Out through the same door',
  blurb: 'Whatever happens in the block, __exit__ runs at its end.',
  legend: { active: 'runs now', done: 'has run', removed: 'error' },
  inputs: [{ name: 'e', label: 'Is there an error?', type: 'string', default: 'yes', hint: 'yes or no' }],
  random: () => ({ e: ['yes', 'no'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const bad = pick(inp.e, ['yes', 'no'], 'yes') === 'yes'
    return trace((t) => {
      const G = t.grid('a', [[''], [''], [''], ['']], { rowLabels: ['__enter__', 'step 1', 'step 2', '__exit__'] })
      const run = (r: number, text: string, role: 'active' | 'removed' = 'active') => {
        G.clear()
        for (let k = 0; k < r; k++) G.role(k, 0, 'done')
        G.set(r, 0, text)
        G.role(r, 0, role)
      }
      run(0, 'opens')
      t.print('open')
      t.step('enter', 'with calls __enter__ first. The door opens.')
      run(1, 'runs')
      t.print('one')
      t.step('one', 'Then the block runs, line by line.')
      if (bad) {
        run(2, 'error', 'removed')
        t.step('two', 'An error in the middle! The rest of the block is skipped.')
        t.ask({ q: 'Does __exit__ still run?', answer: 'Yes', wrong: ['No'], why: 'That is what with is for: it runs in every case.' })
      } else {
        run(2, 'runs')
        t.step('two', 'No error this time. The block runs to its end.')
        t.ask({ q: 'Who closes the door?', answer: '__exit__', wrong: ['The block', 'Nobody'], why: 'with calls it when the block ends, in every case.' })
      }
      run(3, 'closes')
      if (bad) G.role(2, 0, 'dim')
      t.print('close')
      t.step('exit', bad ? '__exit__ runs all the same, and closes the door.' : '__exit__ runs, and closes the door.')
      G.clear()
      if (bad) G.role(2, 0, 'removed')
      if (bad) t.print('ValueError')
      t.step('after', bad ? 'Only then does the error go on its way. The door is closed.' : 'The program goes on below the block. The door is closed.')
    })
  },
}

/* ───────────── May the error go on? ───────────── */

export const swallow: Algorithm = {
  id: 'pl-py-wit-error',
  title: 'Let it go on, or stop it here',
  blurb: '__exit__ is told about the error. If it answers True, the error ends there.',
  legend: { active: 'now', removed: 'the error', done: 'goes on normally' },
  inputs: [{ name: 'e', label: 'The error', type: 'string', default: 'KeyError', hint: 'KeyError, ValueError or none' }],
  random: () => ({ e: ['KeyError', 'ValueError', 'none'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const got = pick(inp.e, ['keyerror', 'valueerror', 'none'], 'keyerror')
    const e = { keyerror: 'KeyError', valueerror: 'ValueError', none: 'None' }[got] as string
    const yes = e === 'KeyError'
    return trace((t) => {
      const G = t.grid('g', [['–'], ['–'], ['–']], { rowLabels: ['block', '__exit__ gets', 'it answers'], label: 'with Ignore(KeyError)' })
      t.step('start', 'Ignore(KeyError) should stop KeyErrors, and nothing else.')
      G.set(0, 0, e === 'None' ? 'no error' : e)
      G.role(0, 0, e === 'None' ? 'active' : 'removed')
      t.step('body', e === 'None' ? 'The block runs through without an error.' : `The block raises a ${e}.`)
      G.clear()
      G.set(1, 0, e)
      G.role(1, 0, 'active')
      t.step('told', e === 'None' ? '__exit__ is called with three times None: no error.' : `__exit__ is told what went wrong. Here: ${e}.`)
      t.ask({ q: 'What does the program do after this?', answer: yes || e === 'None' ? 'It goes on below with' : 'It stops with the error', wrong: [yes || e === 'None' ? 'It stops with the error' : 'It goes on below with'], why: e === 'None' ? 'There was no error to begin with.' : yes ? 'It is a KeyError, so the answer is True, and the error ends here.' : 'It is no KeyError. The answer is False, and the error goes on.' })
      G.clear()
      G.set(2, 0, yes ? 'True' : 'False')
      G.role(2, 0, yes ? 'done' : 'active')
      t.step('answer', yes ? 'It is a KeyError. The answer is True: I have dealt with it.' : e === 'None' ? 'There is nothing to stop. The answer is False.' : `A ${e} is none of its business. The answer is False.`)
      G.clear()
      t.print(yes || e === 'None' ? 'goes on' : e)
      t.step('after', yes ? 'The error is gone, and the program goes on below the block.' : e === 'None' ? 'The program goes on.' : 'So the error goes on, as if with were not there.')
    })
  },
}

/* ───────────── Two halves ───────────── */

export const halves: Algorithm = {
  id: 'pl-py-wit-halves',
  title: 'One yield, two halves',
  blurb: 'With @contextmanager, what stands before the yield is the way in, and what stands behind it the way out.',
  legend: { active: 'runs now', done: 'has run', dim: 'asleep' },
  inputs: [{ name: 't', label: 'Tag', type: 'string', default: 'h1', hint: 'up to 4 letters' }],
  random: () => ({ t: ['h1', 'b', 'p', 'li'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const g = String(inp.t ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 4) || 'h1'
    return trace((t) => {
      const G = t.grid('g', [['before', ''], ['yield', 'the block'], ['after', '']], { colLabels: ['tag', 'with'] })
      t.step('start', 'The generator has two halves, with a yield between them.')
      G.role(0, 0, 'active')
      t.print(`<${g}>`)
      t.step('in', `with starts the generator. It runs up to the yield, and prints <${g}>.`)
      G.clear()
      G.role(0, 0, 'done')
      G.role(1, 0, 'dim')
      G.role(1, 1, 'active')
      t.print('News')
      t.step('body', 'At the yield it falls asleep, and the block has its turn.')
      t.ask({ q: 'The block is over. What happens next?', answer: 'It goes on behind the yield', wrong: ['It starts again', 'Nothing'], why: 'with wakes the generator up once more.' })
      G.clear()
      G.role(0, 0, 'done')
      G.role(1, 1, 'done')
      G.role(2, 0, 'active')
      t.print(`</${g}>`)
      t.step('out', `with wakes it up. The second half runs, and prints </${g}>.`)
      G.clear()
      t.step('after', 'No class. The way in and the way out stand next to each other.')
    })
  },
}

export const algorithms: Algorithm[] = [door, swallow, halves]
