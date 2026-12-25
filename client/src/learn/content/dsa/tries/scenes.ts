import type { TTree } from '../../../engine/tracer'
import { trace } from '../../../engine/tracer'
import { rint } from '../../../algorithms/util'
import { count, scene } from '../plan-scene'

/* Tries — one everyday scene per lesson: the problem, played on real values. */

/** A tree of letters; a finished word ends in a node with a star. */
function letters(T: TTree, words: string[]) {
  const root = T.node('·')
  T.setRoot(root)
  const kid = (id: string, c: string) => T.children(id).find((k) => String(T.v(k))[0] === c)
  for (const w of words) {
    let id = root
    for (const c of w) {
      let k = kid(id, c)
      if (!k) {
        k = T.node(c)
        T.addChild(id, k)
      }
      id = k
    }
    T.set(id, `${w[w.length - 1]}★`)
  }
  return { root, kid }
}

const spelling = scene({
  id: 'trie-scene-spelling',
  title: 'The red line under a wrong word',
  blurb: 'A keyboard follows your letters through the tree of all words.',
  legend: { active: 'the letter typed now', done: 'followed', removed: 'no word goes on like this' },
  inputs: [{ name: 'w', label: 'You type', type: 'string', default: 'trane', hint: 'the tree knows train, tree and ten' }],
  random: () => ({ w: ['trane', 'tree', 'tra', 'tens', 'ten'][rint(0, 4)] }),
  plan: `
start at the top of the tree                   // @start
for each letter: is there a branch for it?
  yes: follow it                               // @follow
  no: no word begins like this, underline      // @wrong
the word is over
  a star here: it is a word                    // @word
  no star: only the beginning of one           // @part`,
  run: ({ w }) => {
    const s = String(w).trim().toLowerCase()
    if (!/^[a-z]{1,7}$/.test(s)) throw new Error('Type one word of 1 to 7 letters.')
    return trace((t) => {
      const A = t.array('A', [...s], { label: 'what you type' })
      const T = t.tree('T', { label: 'the words train, tree, ten (★ ends a word)' })
      const { root, kid } = letters(T, ['train', 'tree', 'ten'])
      let id = root
      T.role(root, 'active')
      t.step('start', 'Nothing typed yet. Every word is still possible.')
      for (let i = 0; i < s.length; i++) {
        const k = kid(id, s[i])
        T.role(id, 'done')
        if (!k) {
          A.role(i, 'removed')
          t.step('wrong', `No branch "${s[i]}" here. No word begins with "${s.slice(0, i + 1)}", so the line appears after ${count(i + 1, 'letter')}, before the word is even finished.`)
          return
        }
        A.role(i, 'done')
        id = k
        T.role(id, 'active')
        t.step('follow', `"${s[i]}": there is a branch. Follow it.`)
      }
      const star = String(T.v(id)).includes('★')
      t.step(star ? 'word' : 'part', star ? `You stop at a star: "${s}" is a word.` : `You stop at a letter without a star. "${s}" is only the beginning of a word, so it is not finished.`)
    })
  },
})

const suggest = scene({
  id: 'trie-scene-suggest',
  title: 'The best suggestion is already written at the branch',
  blurb: 'Each word was searched some number of times. Every node remembers the best word below it.',
  legend: { active: 'you are here', window: 'the way you typed', done: 'written before' },
  plan: `
words with their number of searches            // @words
from the bottom up: note the best word below   // @note
type "t": read the note                        // @t
type "te": read the note                       // @te`,
  run: () =>
    trace((t) => {
      const M = t.map('M', { label: 'word → searches' })
      const words: [string, number][] = [['tea', 5], ['ten', 9], ['to', 7]]
      words.forEach(([w, n]) => M.set(w, n))
      const T = t.tree('T', { label: 'the tree of letters' })
      const { root, kid } = letters(T, words.map(([w]) => w))
      const at = (p: string) => [...p].reduce((id, c) => kid(id, c)!, root)
      t.step('words', 'You type "te" and the box should offer the word that people search most. Walking through all words below "te" works, but below "t" there may be 50,000.')
      for (const p of ['tea', 'ten', 'to', 'te', 't']) {
        const below = words.filter(([w]) => w.startsWith(p)).sort((a, b) => b[1] - a[1])
        T.keep('done').role(at(p), 'active').note(at(p), below[0][0])
        t.step('note', below.length > 1 ? `Below "${p}" are ${below.map(([w, n]) => `${w} (${n})`).join(', ')}. Note the best: ${below[0][0]}. It only had to compare the notes of its children.` : `Below "${p}" is only ${below[0][0]}. Note it.`)
        T.role(at(p), 'done')
      }
      T.clear().role(at('t'), 'active')
      t.step('t', 'Somebody types "t". One step, and the note says: ten.')
      T.clear().role(at('t'), 'done').role(at('te'), 'active')
      t.step('te', 'One more letter, one more step: ten again. The work was done once, before anybody typed.')
    }),
})

const hidden = scene({
  id: 'trie-scene-hidden',
  title: 'Care, card, cart: the same three letters, three times',
  blurb: 'Words hidden in a grid of letters. Count the steps from cell to cell.',
  legend: { active: 'the letter read now', done: 'on the way' },
  plan: `
ONE WORD AT A TIME
  walk its letters from the beginning          // @alone
ALL WORDS TOGETHER
  walk the shared beginning once               // @shared
  then look which words go on                  // @split
compare the steps                              // @sum`,
  run: () =>
    trace((t) => {
      const G = t.grid('G', [['c', 'a', 'r'], ['x', 'o', 'e'], ['k', 't', 'd']], { label: 'the puzzle' })
      const at: Record<string, [number, number]> = { c: [0, 0], a: [0, 1], r: [0, 2], e: [1, 2] }
      let steps = 0
      const show = (w: string) => {
        G.clear()
        ;[...w].forEach((c, i) => {
          const p = at[c]
          if (p) G.role(p[0], p[1], i === w.length - 1 ? 'active' : 'done')
        })
      }
      show('care')
      steps += 4
      t.step('alone', 'Look for "care": c, a, r, e. All there. 4 letters read.', { steps })
      show('car')
      steps += 4
      t.step('alone', 'Look for "card": c, a, r again. Next to r there is no d. 4 looks, three of them for the second time.', { steps })
      steps += 4
      t.step('alone', 'Look for "cart": c, a, r a third time, and no t next to r. Another 4.', { steps })
      steps = 3
      show('car')
      t.step('shared', 'Now together. All three words begin with "car", so walk that once: 3 letters.', { steps })
      steps += 3
      show('care')
      t.step('split', 'From r the words want e, d or t. The neighbours of r are a, o and e, and only e is wanted. Found: care. The other two are ruled out at the same place.', { steps })
      G.clear()
      t.step('sum', `6 looks instead of 12. With 1,000 words that share their beginnings the difference is large, and a tree of letters is what shares them.`, { steps })
    }),
})

const lamps = scene({
  id: 'trie-scene-lamps',
  title: 'Four lamps: where do two rows differ most valuably?',
  blurb: 'A lamp is on when the two rows differ. The left lamp is worth more than all others together.',
  legend: { active: 'the lamp decided now', done: 'on', dim: 'off' },
  inputs: [
    { name: 'a', label: 'First number', type: 'number', default: '5', min: 0, max: 15, hint: '0 to 15' },
    { name: 'b', label: 'Second number', type: 'number', default: '10', min: 0, max: 15, hint: '0 to 15' },
  ],
  random: () => ({ a: String(rint(0, 15)), b: String(rint(0, 15)) }),
  plan: `
write both numbers with the values 8, 4, 2, 1  // @write
for each column, from the left
  different: the lamp is on, add its value     // @on
  equal: the lamp stays off                    // @off
the left column matters most                   // @first`,
  run: ({ a, b }) => {
    const x = Number(a)
    const y = Number(b)
    if (![x, y].every((v) => Number.isInteger(v) && v >= 0 && v <= 15)) throw new Error('Use two numbers from 0 to 15.')
    return trace((t) => {
      const bits = (v: number) => [8, 4, 2, 1].map((p) => (v & p ? 1 : 0))
      const G = t.grid('G', [bits(x), bits(y), ['', '', '', '']], { label: 'which values make the number', rowLabels: [String(x), String(y), 'lamp'], colLabels: ['8', '4', '2', '1'] })
      t.step('write', `${x} and ${y}, written with the values 8, 4, 2 and 1.`, { total: 0 })
      let sum = 0
      ;[8, 4, 2, 1].forEach((p, c) => {
        const d = bits(x)[c] !== bits(y)[c]
        if (d) sum += p
        G.set(2, c, d ? 'on' : 'off')
        G.role(2, c, 'active')
        t.step(d ? 'on' : 'off', d ? `Column ${p}: they differ, so the lamp is on and counts ${p}.` : `Column ${p}: they are equal, so the lamp is off.`, { total: sum })
        G.role(2, c, d ? 'done' : 'dim')
      })
      t.step('first', `${x} XOR ${y} = ${sum}. The left lamp counts 8, and the other three together only 7. So whoever wants the largest result must first look for a partner that differs in the left column.`, { total: sum })
    })
  },
})

export const scenes = [spelling, suggest, hidden, lamps]
