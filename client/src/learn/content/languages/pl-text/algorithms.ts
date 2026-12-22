import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'

/*
 * Characters and strings: five pictures. Where the languages differ (what
 * "length" counts, whether a text can change), the picture follows the
 * reader's. The code beside them is in in/<language>.ts.
 */

const str = (inp: Inputs, k: string, d: string) => (typeof inp[k] === 'string' && inp[k] ? (inp[k] as string) : d)

/* ── Page 1: letters are numbers ── */

export const codes: Algorithm = {
  id: 'pl-text-codes',
  title: 'A text is a row of numbers',
  legend: { active: 'stored now', done: 'stored', dim: 'the end mark' },
  inputs: [{ name: 'word', label: 'A short text', type: 'string', default: 'Cab 7' }],
  code: {},
  run: (inp, lang = 'python') => {
    const word = [...str(inp, 'word', 'Cab 7')].filter((c) => c >= ' ' && c <= '~').slice(0, 5)
    if (!word.length) word.push('C')
    const end = lang === 'c'
    return trace((t) => {
      const g = t.grid('text', [[...word.map((c) => (c === ' ' ? 'space' : c)), ...(end ? [''] : [])], [...word.map(() => ''), ...(end ? [''] : [])]], { rowLabels: ['you see', 'stored'] })
      t.step('start', 'Memory holds only numbers. So every character has a number of its own.')
      word.forEach((c, i) => {
        g.clear()
        for (let k = 0; k < i; k++) g.role(1, k, 'done')
        const code = c.charCodeAt(0)
        g.set(1, i, code)
        g.role(1, i, 'active')
        t.step(
          'read',
          c === ' '
            ? 'Even a space has a code: 32.'
            : /\d/.test(c)
              ? `The character ${c} is stored as ${code}, not as ${c}. The digits start at 48.`
              : /[A-Z]/.test(c)
                ? `${c} is ${code}. The capital letters start at 65, in order.`
                : /[a-z]/.test(c)
                  ? `${c} is ${code}. The small letters start at 97, in order.`
                  : `${c} is ${code}.`,
        )
      })
      if (end) {
        const n = word.length
        g.clear()
        for (let k = 0; k < n; k++) g.role(1, k, 'done')
        g.set(0, n, 'end')
        g.set(1, n, 0)
        g.role(1, n, 'dim')
        t.step('end', 'C adds one more number, a 0, so that it can find the end.')
      }
      t.ask({ q: `Print ${word[0] === ' ' ? 'the space' : word[0]} as a number. What appears?`, answer: String(word[0].charCodeAt(0)), wrong: ['1', 'An error'] })
      g.clear().role(1, 0, 'active')
      t.print(String(word[0].charCodeAt(0)))
      t.step('print', 'Ask for the first character as a number, and you see its code.')
    })
  },
}

/* ── Page 2: one to four bytes ── */

const CHARS: [string, string, string[], string][] = [
  ['a', '97', ['61'], 'A plain English letter takes one byte.'],
  ['é', '233', ['C3', 'A9'], 'A letter with an accent: two bytes.'],
  ['न', '2344', ['E0', 'A4', 'A8'], 'A letter of Hindi: three bytes.'],
  ['🙂', '128578', ['F0', '9F', '99', '82'], 'An emoji: four bytes.'],
]

export const utf8: Algorithm = {
  id: 'pl-text-utf8',
  title: 'Four characters, ten bytes',
  legend: { active: 'the character', done: 'its bytes' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const g = t.grid('bytes', CHARS.map(([c]) => [c, '', '', '', '', '']), { colLabels: ['', 'code', 'byte', 'byte', 'byte', 'byte'] })
      t.step('start', 'Unicode gives every character in the world a number. UTF-8 writes that number in bytes.')
      CHARS.forEach(([, code, bytes, note], r) => {
        g.clear().role(r, 0, 'active')
        g.set(r, 1, code)
        bytes.forEach((b, k) => {
          g.set(r, 2 + k, b)
          g.role(r, 2 + k, 'done')
        })
        t.step('char', note)
      })
      g.clear()
      const units = lang === 'java' || lang === 'js'
      const n = lang === 'python' ? 4 : units ? 5 : 10
      t.ask({ q: 'Four characters, ten bytes. What length does your language give?', answer: String(n), wrong: ['4', '5', '10'].filter((x) => x !== String(n)) })
      t.print(String(n))
      t.step('count', lang === 'python' ? 'Python counts characters: 4.' : units ? 'Your language counts pieces of 2 bytes, and the emoji needs two of them: 5.' : 'Your language counts bytes: 1 + 2 + 3 + 4 is 10.')
    }),
}

/* ── Page 3: what you type and what is kept ── */

export const escapes: Algorithm = {
  id: 'pl-text-escape',
  title: 'What you type, what is kept',
  legend: { active: 'read now', done: 'kept' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const typed = ['a', '\\', 't', '\\', '"', 'b']
      const g = t.grid('text', [typed, ['', '', '', '', '', '']], { rowLabels: ['typed', 'kept'] })
      t.step('start', 'Between the quotes you typed six characters.')
      const kept: number[] = []
      const go = (c: number, v: string, step: string, note: string) => {
        g.clear()
        for (const k of kept) g.role(1, k, 'done')
        g.set(1, c, v)
        g.role(1, c, 'active')
        kept.push(c)
        t.step(step, note)
      }
      go(0, 'a', 'plain', 'An ordinary letter is kept as it is.')
      t.ask({ q: 'Next come a backslash and a t. How many characters are kept?', answer: '1', wrong: ['2', '0'] })
      go(2, 'tab', 'pair', 'A backslash changes the meaning of the next character. Together they are one tab.')
      go(4, '"', 'pair', 'Alone, this quote would end the text. With a backslash it is just a quote.')
      go(5, 'b', 'plain', 'Another ordinary letter.')
      g.clear()
      for (const k of kept) g.role(1, k, 'done')
      t.print('a\t"b')
      t.step('print', 'Six typed, four kept.')
    }),
}

/* ── Page 4: a number has to become text ── */

export const joining: Algorithm = {
  id: 'pl-text-join',
  title: 'Gluing pieces together',
  legend: { active: 'just made', done: 'used' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const q = (s: string) => `"${s}"`
      const g = t.grid('pieces', [[q('Asha')], [''], [''], ['']], { rowLabels: ['name', 'score', 'as text', 'line'] })
      g.role(0, 0, 'active')
      t.step('start', 'A text.')
      g.clear().set(1, 0, 92)
      g.role(1, 0, 'active')
      t.step('number', 'And a number. The two are stored in different ways.')
      const glues = lang === 'java' || lang === 'js'
      t.ask({ q: 'Can a text and the number 92 be joined as they are?', answer: glues ? 'Yes, + makes 92 a text' : 'No, 92 must become text', wrong: [glues ? 'No, 92 must become text' : 'Yes, + makes 92 a text', 'Yes, and they are added up'] })
      g.clear().set(2, 0, q('92'))
      g.role(2, 0, 'active').arrow([1, 0], [2, 0])
      t.step('convert', lang === 'java' || lang === 'js' ? '+ next to a text turns the number into the characters 9 and 2 for you.' : 'First the number becomes two characters, 9 and 2.')
      g.clear().set(3, 0, q('Asha: 92'))
      g.role(0, 0, 'done').role(2, 0, 'done').role(3, 0, 'active')
      t.step('join', 'Now all the pieces are text, and they are put end to end.')
      g.clear()
      t.print('Asha: 92')
      t.step('print', 'One text, ready to print.')
    }),
}

/* ── Page 5: change it, or make a new one ── */

export const change: Algorithm = {
  id: 'pl-text-change',
  title: 'From cat to bat',
  legend: { active: 'new', done: 'copied' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const inPlace = lang === 'c' || lang === 'cpp' || lang === 'rust'
      const g = t.grid('texts', inPlace ? [['c', 'a', 't']] : [['c', 'a', 't'], ['', '', '']], { rowLabels: inPlace ? ['s'] : ['s', 't'] })
      t.step('start', 's holds three letters.')
      t.ask({ q: 'The c should become a b. Can s itself change?', answer: inPlace ? 'Yes, right where it is' : 'No, a new text is made', wrong: [inPlace ? 'No, a new text is made' : 'Yes, right where it is', 'Only if it gets longer'] })
      if (inPlace) {
        g.set(0, 0, 'b')
        g.role(0, 0, 'active')
        t.step('change', 'The first letter is replaced, right where it is.')
        g.clear()
        t.print('bat')
        t.step('print', 's itself has changed. "cat" is gone.')
        return
      }
      g.set(1, 0, 'b')
      g.role(1, 0, 'active')
      t.step('change', 'In your language a text never changes. So a new one is started, with b.')
      g.set(1, 1, 'a')
      g.set(1, 2, 't')
      g.role(1, 1, 'done').role(1, 2, 'done')
      t.step('change', 'The rest is taken over from s.')
      g.clear()
      t.print('cat bat')
      t.step('print', 'Now there are two texts. s is still "cat".')
    }),
}

export const algorithms: Algorithm[] = [codes, utf8, escapes, joining, change]
