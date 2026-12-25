import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { num, story, whole } from '../story'
import { charsOf, vis } from './algorithms1'

/* Strings — animations of where the idea is used. */

const TEXTS = ['phhw ph khuh', 'zkhuh lv shwh', 'qhyhu qhhghg']

/** The most common letter gives a Caesar cipher away. */
export const strBreakCipher: Algorithm = {
  id: 'str-break-cipher',
  story: true,
  title: 'Reading a secret message by counting',
  blurb: 'Every letter was moved by the same secret amount. In English e is the most common letter, so the most common secret letter is probably e.',
  legend: { best: 'most common', write: 'just written' },
  inputs: [{ name: 's', label: 'Secret text (small letters, up to 14)', type: 'string', default: TEXTS[0] }],
  random: () => ({ s: TEXTS[Math.floor(Math.random() * TEXTS.length)] }),
  code: {
    pseudo: `
read the secret text s                 // @start
count each letter of s                 // @count
top ← the most common letter           // @top
k ← top − 'e'                          // @shift
move every letter back by k            // @move
read it                                // @done`,
    cpp: `
string crack(string s) {               // @start
    int cnt[26] = {};
    for (char c : s) if (c != ' ') cnt[c - 'a']++;     // @count
    int top = max_element(cnt, cnt + 26) - cnt;        // @top
    int k = (top - ('e' - 'a') + 26) % 26;             // @shift
    for (char& c : s)
        if (c != ' ') c = (c - 'a' - k + 26) % 26 + 'a';   // @move
    return s;                          // @done
}`,
    java: `
static String crack(String s) {        // @start
    int[] cnt = new int[26];
    for (char c : s.toCharArray()) if (c != ' ') cnt[c - 'a']++;   // @count
    int top = 0;
    for (int i = 1; i < 26; i++) if (cnt[i] > cnt[top]) top = i;   // @top
    int k = (top - 4 + 26) % 26;       // @shift
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray())
        sb.append(c == ' ' ? c : (char) ((c - 'a' - k + 26) % 26 + 'a'));   // @move
    return sb.toString();              // @done
}`,
    python: `
def crack(s):                          # @start
    cnt = [0] * 26
    for c in s:
        if c != ' ': cnt[ord(c) - 97] += 1             # @count
    top = cnt.index(max(cnt))          # @top
    k = (top - 4) % 26                 # @shift
    out = [c if c == ' ' else chr((ord(c) - 97 - k) % 26 + 97) for c in s]   # @move
    return ''.join(out)                # @done`,
    js: `
function crack(s) {                    // @start
  const cnt = Array(26).fill(0);
  for (const c of s) if (c !== ' ') cnt[c.charCodeAt(0) - 97]++;   // @count
  const top = cnt.indexOf(Math.max(...cnt));           // @top
  const k = (top - 4 + 26) % 26;       // @shift
  const out = [...s].map((c) => c === ' ' ? c
    : String.fromCharCode((c.charCodeAt(0) - 97 - k + 26) % 26 + 97));   // @move
  return out.join('');                 // @done
}`,
    c: `
void crack(char *s) {                  // @start
    int cnt[26] = {0}, top = 0;
    for (int i = 0; s[i]; i++) if (s[i] != ' ') cnt[s[i] - 'a']++;   // @count
    for (int i = 1; i < 26; i++) if (cnt[i] > cnt[top]) top = i;     // @top
    int k = (top - 4 + 26) % 26;       // @shift
    for (int i = 0; s[i]; i++)
        if (s[i] != ' ') s[i] = (s[i] - 'a' - k + 26) % 26 + 'a';    // @move
}                                      // @done`,
  },
  run: ({ s }) =>
    trace((t) => {
      const v = charsOf(s, 14, 'secret text')
      if (v.some((c) => !/[a-z ]/.test(c)) || !v.some((c) => c !== ' ')) throw new Error('Use small letters a to z and spaces only.')
      const letters = [...new Set(v.filter((c) => c !== ' '))].sort()
      const a = t.array('s', v.map(vis), { label: 'secret text', dense: true })
      const G = t.grid('cnt', [letters, letters.map(() => 0)], { label: 'how often each letter comes', rowLabels: ['letter', 'count'] })
      const out = t.array('out', v.map((c) => (c === ' ' ? '␣' : '?')), { label: 'the message', dense: true })
      t.step('start', 'Somebody moved every letter of a message by the same secret amount. There are 25 amounts to try, or one clever guess.', { letters: v.filter((c) => c !== ' ').length })
      const cnt = new Map<string, number>()
      for (const c of letters) {
        const n = v.filter((x) => x === c).length
        cnt.set(c, n)
        G.clear().set(1, letters.indexOf(c), n)
        G.role(1, letters.indexOf(c), 'write')
        t.step('count', `The letter ${c} comes ${n === 1 ? 'once' : `${n} times`}.`, { letter: c, count: n })
      }
      const top = letters.reduce((m, c) => (cnt.get(c)! > cnt.get(m)! ? c : m))
      G.clear().role(0, letters.indexOf(top), 'best')
      t.step('top', `${top} is the most common letter here, with ${cnt.get(top)}. In ordinary English text that is usually e.`, { top })
      const k = (top.charCodeAt(0) - 101 + 26) % 26
      t.step('shift', `So guess that ${top} stands for e. From e to ${top} is ${k} place${k === 1 ? '' : 's'}: that was the secret amount.`, { top, k })
      const dec = (c: string) => String.fromCharCode(((c.charCodeAt(0) - 97 - k + 26) % 26) + 97)
      for (let i = 0; i < v.length; i++) {
        if (v[i] === ' ') continue
        a.clear().ptr('i', i).role(i, 'active')
        out.clear().set(i, dec(v[i]))
        out.role(i, 'write')
        t.step('move', `${v[i]} goes back ${k}: it was ${dec(v[i])}.`, { i, k })
      }
      a.clear().ptr('i', null)
      out.clear()
      const msg = v.map((c) => (c === ' ' ? ' ' : dec(c))).join('')
      t.step('done', `The message reads "${msg}". A short text can mislead the guess, but the longer the text, the more surely the counts give the secret away.`, { message: msg })
    }),
}

const phones = story({
  id: 'str-two-phones',
  title: 'One message, two phones',
  blurb: 'Only numbers travel through the air. Both phones must read them with the same table.',
  inputs: [{ name: 's', label: 'Message (up to 6 letters)', type: 'string', default: 'Hello' }, num('off', 'The other phone’s table is moved by', 0, 0, 5)],
  random: () => ({ s: ['Hello', 'Namo', 'Good', 'Yes'][rint(0, 3)], off: String(rint(0, 3)) }),
  legend: { active: 'sent now' },
  plain: [
    ['start', 'the first phone looks up each letter'],
    ['send', 'send the number, not the letter'],
    ['done', 'the second phone looks it up in its own table'],
  ],
  play: (t, { s, off }) => {
    const v = charsOf(s, 6, 'letters')
    if (v.some((c) => !/[A-Za-z]/.test(c))) throw new Error('Use letters from A to Z only.')
    const d = whole(off, 0, 5, 'a shift')
    const A = t.array('a', v, { label: 'typed on phone 1' })
    const N = t.array('n', v.map(() => null), { label: 'numbers in the air' })
    const B = t.array('b', v.map(() => null), { label: 'shown on phone 2' })
    t.step('start', `You type "${v.join('')}". A letter cannot be sent. The phone looks up its number in a table.`, {})
    v.forEach((c, i) => {
      const x = c.charCodeAt(0)
      A.clear().role(i, 'active')
      N.clear().set(i, x)
      B.clear().set(i, String.fromCharCode(x + d))
      B.role(i, 'write')
      t.step('send', `${c} has number ${x}. Phone 2 looks up ${x} and shows ${String.fromCharCode(x + d)}.`, { letter: c, number: x })
    })
    A.clear()
    B.clear()
    t.step('done', d ? `The tables differ by ${d}, so your friend reads "${v.map((c) => String.fromCharCode(c.charCodeAt(0) + d)).join('')}". Every number arrived correctly. Only the agreement was missing.` : 'Both use the same table, so the message arrives. Now set the other table to 1 and press Run.', { 'moved by': d })
  },
})

const notebook = story({
  id: 'str-copy-notebook',
  title: 'Copying the page for every new word',
  blurb: 'A page that may not be changed must be written again for each word. Slips are written once.',
  inputs: [num('n', 'Words', 6, 2, 8)],
  random: () => ({ n: String(rint(3, 8)) }),
  legend: { active: 'written now' },
  plain: [
    ['start', 'nothing written yet'],
    ['word', 'page: copy all old words, add the new one; slip: write the new one'],
    ['done', 'slips: join them once at the end'],
  ],
  play: (t, { n }) => {
    const N = whole(n, 2, 8, 'a number of words')
    const G = t.grid('g', Array.from({ length: N }, () => [null, null]), { label: 'words written for each new word', rowLabels: Array.from({ length: N }, (_, i) => `${i + 1}`), colLabels: ['new page', 'slip'] })
    let a = 0
    let b = 0
    t.step('start', `A text of ${N} words comes in, one word at a time. On your page nothing may be added later, so a longer text needs a new page.`, { page: 0, slips: 0 })
    for (let i = 1; i <= N; i++) {
      a += i
      b++
      G.clear().set(i - 1, 0, i)
      G.set(i - 1, 1, 1)
      G.role(i - 1, 0, 'active')
      t.step('word', `Word ${i}: the new page needs ${i - 1} old word${i === 2 ? '' : 's'} and 1 new one. On slips it is 1.`, { page: a, slips: b })
    }
    G.clear()
    b += N
    t.step('done', `The pages took ${a} words of writing. The slips took ${N}, and ${N} more to join them: ${b}. For 1,000 words it is 5,00,500 against 2,000. A builder is the box for the slips.`, { page: a, slips: b })
  },
})

const mirror = story({
  id: 'str-mirror',
  title: 'Hold the word against a mirror',
  blurb: 'Two people walk in from the two ends and call out their letters. They stop as soon as they disagree.',
  inputs: [{ name: 's', label: 'Word (up to 9 letters)', type: 'string', default: 'rotator' }],
  random: () => ({ s: ['rotator', 'noon', 'planet', 'level', 'racecat'][rint(0, 4)] }),
  legend: { compare: 'called out now', done: 'agreed' },
  plain: [
    ['start', 'one stands at each end'],
    ['same', 'same letter: both step inwards'],
    ['diff', 'different: stop, no palindrome'],
    ['done', 'they meet: it is a palindrome'],
  ],
  play: (t, { s }) => {
    const v = charsOf(String(s).toLowerCase(), 9, 'letters')
    const A = t.array('a', v, { label: 'the word' })
    let i = 0
    let j = v.length - 1
    A.ptr('Anu', i).ptr('Raj', j)
    t.step('start', `Anu stands at the first letter, Raj at the last. They need no copy of the word.`, { calls: 0 })
    let k = 0
    while (i < j) {
      k++
      A.clear().ptr('Anu', i).ptr('Raj', j)
      for (let q = 0; q < i; q++) A.role(q, 'done').role(v.length - 1 - q, 'done')
      A.role(i, 'compare').role(j, 'compare')
      if (v[i] !== v[j]) {
        t.step('diff', `Anu says ${v[i]}, Raj says ${v[j]}. That settles it after ${k} call${k > 1 ? 's' : ''}: not a palindrome. Nobody has to look further in.`, { calls: k })
        return
      }
      t.step('same', `Both say ${v[i]}. One step inwards.`, { calls: k })
      i++
      j--
    }
    A.clear().ptr('Anu', null).ptr('Raj', null)
    t.step('done', `They have met${v.length % 2 ? `. The letter in the middle, ${v[(v.length - 1) / 2]}, is its own mirror image` : ''}. ${k} calls for ${v.length} letters: a palindrome.`, { calls: k })
  },
})

const formField = story({
  id: 'str-form-field',
  title: 'What did the user mean by this?',
  blurb: 'A price typed by hand has spaces, a sign and words around it. Read one character at a time and know where you are.',
  inputs: [{ name: 's', label: 'Typed text (up to 11)', type: 'string', default: ' Rs 250 now' }],
  random: () => ({ s: [' Rs 99', '1200/-', 'pay 45 now', '  7 cups'][rint(0, 3)] }),
  legend: { active: 'reading', dim: 'skipped' },
  plain: [
    ['before', 'before the number: skip what is no digit'],
    ['digit', 'inside the number: value × 10 + digit'],
    ['end', 'after a digit something else comes: stop'],
    ['none', 'no digit at all: say so'],
  ],
  play: (t, { s }) => {
    const v = charsOf(s, 11, 'text')
    const A = t.array('a', v.map(vis), { label: 'what was typed', dense: true })
    let val = 0
    let inside = false
    for (let i = 0; i < v.length; i++) {
      A.clear()
      for (let k = 0; k < i; k++) if (!/\d/.test(v[k])) A.role(k, 'dim')
      A.role(i, 'active')
      const c = v[i]
      if (/\d/.test(c)) {
        const was = val
        val = val * 10 + Number(c)
        t.step('digit', inside ? `${c}: still in the number. ${was} · 10 + ${c} = ${val}.` : `${c}: the number begins. The value is ${val}.`, { state: 'inside', value: val })
        inside = true
      } else if (inside) {
        t.step('end', `${vis(c)} is no digit, and we were inside the number. So it is over: ${val}.`, { state: 'after', value: val })
        return
      } else t.step('before', `${vis(c)} is no digit, and no number has begun. Skip it.`, { state: 'before', value: val })
    }
    A.clear()
    t.step(inside ? 'end' : 'none', inside ? `The text is over, and so is the number: ${val}.` : 'No digit was found. A good program asks again here, and does not go on with 0.', { state: inside ? 'after' : 'before', value: val })
  },
})

const names = story({
  id: 'str-name-list',
  title: 'Where does the new name go?',
  blurb: 'A new contact is compared with the names in the list, letter by letter, until the first difference.',
  inputs: [{ name: 's', label: 'New name (up to 6 letters)', type: 'string', default: 'Asmita' }],
  random: () => ({ s: ['Asmita', 'Ash', 'Deepa', 'Zoya', 'Amar'][rint(0, 4)] }),
  legend: { active: 'compared now', new: 'the new name' },
  plain: [
    ['start', 'the list is in order'],
    ['after', 'first difference: the new letter is larger, go on'],
    ['here', 'the new letter is smaller, or the name ends: stop'],
    ['done', 'put it in here'],
  ],
  play: (t, { s }) => {
    const w = String(s).trim()
    if (!/^[A-Za-z]{1,6}$/.test(w)) throw new Error('Use 1 to 6 letters.')
    const x = w[0].toUpperCase() + w.slice(1).toLowerCase()
    const L = ['Amit', 'Asha', 'Divya', 'Ravi']
    const G = t.grid('g', L.map((n) => [n]), { label: 'contacts' })
    t.step('start', `${x} is new. The list is in dictionary order, and must stay so.`, { new: x })
    let i = 0
    for (; i < L.length; i++) {
      const y = L[i]
      let k = 0
      while (k < x.length && k < y.length && x[k] === y[k]) k++
      const later = k < x.length && (k === y.length || x[k] > y[k])
      G.clear().role(i, 0, 'active')
      const same = k ? `"${x.slice(0, k)}" is the same. ` : ''
      const why = k === x.length ? `Then ${x} ends, so it comes first` : k === y.length ? `Then ${y} ends, so ${x} comes later` : `Then ${x[k]} against ${y[k]}: ${x[k]} comes ${later ? 'later' : 'earlier'}`
      t.step(later ? 'after' : 'here', `${x} and ${y}: ${same}${k ? why : why.replace('Then ', '')}. ${later ? 'Go on.' : 'Stop here.'}`, { new: x, 'letters read': Math.min(k + 1, x.length) })
      if (!later) break
    }
    G.clear()
    G.rows.splice(i, 0, [x])
    G.role(i, 0, 'new')
    t.step('done', `${x} goes to place ${i + 1}. The length of the names was never asked. Only the first difference counted.`, { new: x, place: i + 1 })
  },
})

const fax = story({
  id: 'str-fax',
  title: 'Reading a picture over the phone',
  blurb: 'You describe a line of black and white dots. Saying how many of each is shorter than saying every dot.',
  inputs: [{ name: 's', label: 'One line: W and B (up to 14)', type: 'string', default: 'WWWWWWBBWWWWB' }],
  random: () => ({ s: ['WWWWBBBBWWWW', 'WWWWWWWWWWWWB', 'WBWBWBWB', 'BBBWWWWWWBB'][rint(0, 3)] }),
  legend: { window: 'one run' },
  plain: [
    ['start', 'stand at the first dot'],
    ['run', 'walk to the end of the equal dots, say how many'],
    ['done', 'compare the lengths'],
  ],
  play: (t, { s }) => {
    const v = [...String(s).toUpperCase().replace(/\s/g, '')]
    if (!v.length || v.length > 14 || v.some((c) => c !== 'W' && c !== 'B')) throw new Error('Use 1 to 14 letters W or B.')
    const A = t.array('a', v, { label: 'one line of the picture', dense: true })
    const O = t.array('o', [], { label: 'what you say' })
    t.step('start', `${v.length} dots. Your friend draws what you say.`, { dots: v.length, said: 0 })
    let i = 0
    while (i < v.length) {
      let j = i
      while (j < v.length && v[j] === v[i]) j++
      A.clear()
      for (let k = i; k < j; k++) A.role(k, 'window')
      O.clear().push(`${j - i}${v[i]}`)
      O.role(O.length - 1, 'new')
      t.step('run', `From dot ${i} to ${j - 1} it is all ${v[i] === 'W' ? 'white' : 'black'}: "${j - i} ${v[i] === 'W' ? 'white' : 'black'}". Go on at ${j}, not at ${i + 1}.`, { dots: v.length, said: O.length })
      i = j
    }
    A.clear()
    O.clear()
    t.step('done', `${O.length} words in place of ${v.length} dots.${O.length * 2 >= v.length ? ' That hardly pays, because the runs are short.' : ' Long runs make it short.'} Each dot was read once.`, { dots: v.length, said: O.length })
  },
})

export const stories: Algorithm[] = [strBreakCipher, phones, notebook, mirror, formField, names, fax]
