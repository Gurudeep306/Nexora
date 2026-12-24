import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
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

export const stories: Algorithm[] = [strBreakCipher]
