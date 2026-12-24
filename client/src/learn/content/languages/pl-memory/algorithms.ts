import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Stack and heap: the same stack slots used again by the next call, a block
 * that outlives the call that made it, b = a for a list, who gives a block
 * back, and a stack that fills up. The code is in in/<language>.ts; the steps
 * differ where the languages do.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
/** What the bottom frame is called: Python and JavaScript run the file itself. */
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')

/* ───────────── The same slots, used twice ───────────── */

export const memStack: Algorithm = {
  id: 'pl-mem-stack',
  title: 'Two calls, one place',
  legend: { active: 'written now', dim: 'free again' },
  inputs: [{ name: 'a', label: 'a', type: 'number', default: '3', min: 1, max: 9 }],
  random: () => ({ a: String(rint(2, 9)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 3, 1, 9)
    const base = home(lang)
    return trace((t) => {
      const M = t.grid('mem', [[a, '', '', '', '']], { label: 'Stack memory', colLabels: ['a', 'x', 'y', 'free', 'free'] })
      /** What the two slots after main's own are called now. */
      const names = (n: string, own: string) => (M.opts.colLabels = ['a', 'x', 'y', n, own])
      M.role(0, 0, 'active')
      t.step('start', `${base === 'main' ? 'main' : 'The program'} has three slots. The rest of the stack is free.`)
      const call = (name: string, local: string, value: number, how: string, into: number, first: boolean) => {
        M.clear()
        names('n', local)
        M.set(0, 3, a)
        M.set(0, 4, '')
        M.role(0, 3, 'active')
        if (!first) t.ask({ q: 'cube starts now. Which slots does it get?', answer: 'The same two', wrong: ['Two new ones', 'None'] })
        t.step(`${name}In`, first ? `${name} starts and takes the next two slots. They are its frame.` : `${name} starts. It gets the very same two slots.`)
        M.clear()
        M.set(0, 4, value)
        M.role(0, 4, 'active')
        t.step(`${name}Run`, `${how} = ${value} goes into ${name}'s own slot.`)
        M.clear()
        names('free', 'free')
        M.set(0, into, value)
        M.role(0, into, 'active')
        M.role(0, 3, 'dim').role(0, 4, 'dim')
        t.step(`${name}Out`, first ? `${name} returns. Nothing is erased, its slots are just free.` : `${name} returns, and the slots are free once more.`)
      }
      call('square', 's', a * a, `${a} × ${a}`, 1, true)
      call('cube', 'c', a * a * a, `${a} × ${a} × ${a}`, 2, false)
      M.role(0, 2, null)
      t.print(String(a * a + a * a * a))
      t.step('done', 'Two calls, one place in memory. That is why a local ends with its call.')
    })
  },
}

/* ───────────── A block that outlives its call ───────────── */

export const memHeap: Algorithm = {
  id: 'pl-mem-heap',
  title: 'The block stays',
  legend: {},
  inputs: [{ name: 'n', label: 'how many squares', type: 'number', default: '3', min: 1, max: 5 }],
  random: () => ({ n: String(rint(2, 5)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 3, 1, 5)
    const base = home(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Stack')
      S.push(base, {})
      t.step('start', base === 'main' ? 'Only main is on the stack.' : 'Only the program itself is on the stack.')
      S.push('squares', { n }).role('n', 'active')
      t.step('call', 'squares gets a frame, as every call does.')
      // malloc gives room for all n numbers at once, unfilled; the lists of the others grow.
      S.clear().object('block', 'Heap', lang === 'c' ? Array.from({ length: n }, () => '?') : []).ref('xs', 'block').role('xs', 'active')
      t.step('alloc', lang === 'c' ? 'It gets a block with all its room at once. Nothing useful is in it yet.' : 'It gets a block on the heap. xs is an arrow to it.')
      for (let i = 0; i < n; i++) {
        S.clear()
        if (lang === 'c') S.put('block', i, i * i, 'active')
        else S.append('block', i * i, 'active')
        t.step('fill', `${i} × ${i} = ${i * i} goes into the block.`)
      }
      S.clear().givesRef('block').pop('s')
      t.ask({ q: 'What is left on the heap?', answer: 'The block', wrong: ['Nothing'] })
      t.step('ret', 'The frame is gone. The block is still there.')
      S.clear().put('block', n - 1, (n - 1) * (n - 1), 'active')
      t.print(String((n - 1) * (n - 1)))
      t.step('use', `${base === 'main' ? 'main' : 'The program'} follows its own arrow and reads the last number.`)
      S.clear().drop('block').set('s', lang === 'c' ? 'old address' : 'nothing')
      if (lang === 'cpp' || lang === 'rust') S.forget('s')
      t.step(
        'free',
        lang === 'c'
          ? 'free gives the block back. In C this line is your job.'
          : lang === 'cpp' || lang === 'rust'
            ? 's ends, and its block goes with it.'
            : lang === 'python'
              ? 'No arrow is left, so Python takes the block away.'
              : 'No arrow is left. The collector takes the block later.',
      )
    })
  },
}

/* ───────────── b = a, for a list ───────────── */

export const memCopy: Algorithm = {
  id: 'pl-mem-copy',
  title: 'b = a, for a list',
  legend: { active: 'new or changed', dim: 'may not be used' },
  inputs: [{ name: 'x', label: 'new first number', type: 'number', default: '9', min: -99, max: 99 }],
  random: () => ({ x: String(rint(4, 50)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const x = num(inp.x, 9, -99, 99)
    const copies = lang === 'cpp'
    const moves = lang === 'rust'
    return trace((t) => {
      const S = t.calls('calls', 'Stack')
      S.push(home(lang), {}).object('one', 'Heap', [1, 2, 3]).ref('a', 'one').role('a', 'active')
      t.step('start', 'The numbers are on the heap. a is an arrow to them.')
      S.clear()
      if (copies) S.object('two', 'Heap, second block', [1, 2, 3]).ref('b', 'two')
      else S.ref('b', 'one')
      S.role('b', 'active')
      if (moves) S.set('a', 'moved').role('a', 'dim')
      t.ask({ q: 'b = a runs. How many blocks of numbers are there now?', answer: copies ? 'Two' : 'One', wrong: [copies ? 'One' : 'Two', 'None'] })
      t.step(
        'copy',
        copies
          ? 'In C++ this makes a second block and copies every number.'
          : moves
            ? 'In Rust the block has one owner. It moves to b, and a may not be used again.'
            : lang === 'go'
              ? 'The slice is copied, the numbers are not. Two arrows, one array.'
              : 'Only the arrow is copied. Two names, one block.',
      )
      S.clear().put(copies ? 'two' : 'one', 0, x, 'active')
      if (moves) S.role('a', 'dim')
      t.step('change', copies ? `b's block changes to ${x}. a's block is not touched.` : moves ? `b changes the block it owns: ${x}.` : `The change goes along b's arrow: ${x}. a's arrow ends in the same place.`)
      S.clear()
      if (moves) S.role('a', 'dim')
      t.print(moves ? String(x) : `${copies ? 1 : x} ${x}`)
      t.step('read', copies ? 'a still says 1. Two lists.' : moves ? 'Only b can be read. Naming a here would not compile.' : `Both say ${x}. There was only ever one list.`)
    })
  },
}

/* ───────────── Who gives the block back? ───────────── */

export const memFree: Algorithm = {
  id: 'pl-mem-free',
  title: 'Who frees the block?',
  legend: { active: 'new now', dim: 'no arrow left' },
  inputs: [{ name: 'rounds', label: 'calls', type: 'number', default: '2', min: 1, max: 3 }],
  random: () => ({ rounds: String(rint(1, 3)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const rounds = num(inp.rounds, 2, 1, 3)
    const collected = lang === 'java' || lang === 'js' || lang === 'go'
    return trace((t) => {
      const S = t.calls('calls', 'Stack')
      S.push(home(lang), {})
      t.step('start', `${rounds === 1 ? 'One call' : `${rounds} calls`} to work. Each needs a block for a moment.`)
      for (let r = 1; r <= rounds; r++) {
        const id = `b${r}`
        S.clear().push('work', {}).object(id, `Block ${r}`, [r, r]).ref('xs', id).role('xs', 'active')
        if (collected) for (let k = 1; k < r; k++) S.put(`b${k}`, 0, k, 'dim').put(`b${k}`, 1, k, 'dim')
        t.step('make', r === 1 ? 'work makes a block. xs is the only arrow to it.' : `Call ${r} makes a block of its own.`)
        if (lang === 'c') {
          S.clear().drop(id).set('xs', 'old address')
          if (r === 1) t.ask({ q: 'What does xs hold now?', answer: 'Old address', wrong: ['NULL', 'Numbers'] })
          t.step('free', r === 1 ? 'free gives the block back. xs keeps the old address.' : 'free gives this one back too.')
        }
        S.clear().pop()
        if (collected) S.object(id, `Block ${r}`, [r, r]).put(id, 0, r, 'dim').put(id, 1, r, 'dim')
        else S.drop(id)
        if (r === 1 && lang !== 'c')
          t.ask(
            collected
              ? { q: 'work is over. When is its block freed?', answer: 'Later', wrong: ['Right now', 'Never'] }
              : { q: 'work is over. When is its block freed?', answer: 'Right now', wrong: ['Later', 'Never'] },
          )
        if (collected) for (let k = 1; k < r; k++) S.put(`b${k}`, 0, k, 'dim').put(`b${k}`, 1, k, 'dim')
        t.step(
          'end',
          lang === 'c'
            ? 'The frame goes. No block is left behind.'
            : lang === 'cpp' || lang === 'rust'
              ? r === 1
                ? 'The closing brace ends xs, and xs takes its block with it.'
                : 'Again the brace frees it. Nobody wrote a line for that.'
              : lang === 'python'
                ? r === 1
                  ? 'The frame goes, and the last arrow with it. Python frees the block at once.'
                  : 'The count of arrows drops to 0, so this block goes too.'
                : r === 1
                  ? 'The frame goes, and the arrow with it. Nobody can reach the block now.'
                  : 'One more block that nobody can reach.',
        )
      }
      if (collected) {
        for (let r = 1; r <= rounds; r++) S.drop(`b${r}`)
        t.step('done', 'Some time later the collector runs. It keeps what an arrow reaches and frees the rest.')
      } else t.step('done', lang === 'c' ? 'Leave out one free, and that block stays lost until the program ends: a leak.' : 'Every block went back at a moment you can point at.')
    })
  },
}

/* ───────────── A stack that fills up ───────────── */

const FULL: Record<string, string> = {
  c: 'Segmentation fault',
  cpp: 'Segmentation fault',
  java: 'StackOverflowError',
  python: 'RecursionError',
  js: 'RangeError',
  rust: 'has overflowed its stack',
}

export const memDepth: Algorithm = {
  id: 'pl-mem-depth',
  title: 'Room for three frames',
  legend: { removed: 'no room' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '2', min: 1, max: 3, hint: '1 fits, 2 does not' }],
  random: () => ({ n: String(rint(1, 3)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const n = num(inp.n, 2, 1, 3)
    // Python has a sum of its own, so the lesson's function doesn't take its name.
    const f = lang === 'python' ? 'add_up' : 'sum'
    let room = 3
    let used = 1
    return trace((t) => {
      const S = t.calls('calls', 'Stack')
      S.push(home(lang), {})
      t.step('start', 'A tiny stack, with room for only 3 frames.')
      for (let k = n; k >= 0; k--) {
        S.clear()
        if (used === room) {
          t.ask({ q: `All ${room} frames are in use. What now?`, answer: lang === 'go' ? 'It grows' : 'It crashes', wrong: [lang === 'go' ? 'It crashes' : 'It grows', 'It waits'] })
          if (lang !== 'go') {
            S.refuse(`${f}(${k})`, 'no room')
            t.print(FULL[lang] ?? 'stack overflow')
            t.step('full', `No room for ${f}(${k}). This is a stack overflow.`)
            return
          }
          room *= 2
          t.step('full', 'Go moves the stack to a place twice as big.')
        }
        if (k) S.push(f, { n: k }).role('n', 'active')
        else S.push(`${f}(0)`)
        used++
        if (!k && room === 3) t.ask({ q: 'n is 0 now. What does this call do?', answer: 'Gives 0', wrong: ['Calls again', 'Crashes'] })
        t.step(k ? 'call' : 'base', k ? `${f}(${k}) starts, and will wait for ${f}(${k - 1}). ${used} of ${room} used.` : 'n is 0: no more calls. Now the frames can go.')
      }
      let total = 0
      for (let k = 0; k <= n; k++) {
        total += k
        S.clear()
        if (k) S.gives(total)
        else S.note('gives 0')
        t.step(k ? 'ret' : 'base', k ? `${k} + ${total - k} = ${total}.` : `${f}(0) hands back 0.`)
        S.pop()
      }
      S.clear()
      t.print(String(total))
      t.step('done', lang === 'go' ? (room > 3 ? 'It fitted, because the stack grew.' : 'It fitted without growing.') : `It fitted: ${n + 2} frames at the deepest point.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, memStack, memHeap, memCopy, memFree, memDepth]
