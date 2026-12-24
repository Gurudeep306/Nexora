import { count, scene } from '../scene'

/*
 * String algorithms: an everyday scene for each lesson, shown before its algorithm.
 */

const text = (v: unknown, what: string, lo: number, hi: number) => {
  const s = String(v ?? '').trim()
  if (s.length < lo || s.length > hi || /\s/.test(s)) throw new Error(`${what}: ${lo} to ${hi} characters without spaces.`)
  return s
}
const show = (s: string) => (s ? `"${s}"` : 'nothing')

/* ── KMP: a door lock that listens ── */

export const salKeypad = scene({
  id: 'sal-keypad',
  title: 'A door lock that listens',
  blurb: 'The door opens as soon as its code has been typed, whatever came before it. After a wrong key, how much of the code is still good?',
  legend: { active: 'the key pressed now', found: 'the part of the code that is ready', compare: 'the key it hoped for' },
  inputs: [
    { name: 'code', label: 'Code', type: 'string', default: '12123' },
    { name: 'keys', label: 'Keys pressed', type: 'string', default: '1212123' },
  ],
  pseudo: `
nothing is ready yet                               // @init
for each key
  it is the next one of the code: one more ready   // @right
  it is not: what ends here and begins the code?   // @wrong
the whole code is ready: open                      // @open
the keys are over: stay closed                     // @shut`,
  run: (t, inp) => {
    const code = text(inp.code, 'Code', 2, 7)
    const keys = text(inp.keys, 'Keys pressed', 1, 12)
    const K = t.array('keys', [...keys], { label: 'keys pressed' })
    const C = t.array('code', [...code], { label: 'the code' })
    let k = 0
    t.step('init', `The lock waits for ${code}. It remembers one thing only: how much of the code is ready.`, { ready: 0 })
    for (let i = 0; i < keys.length; i++) {
      K.clear()
      C.clear()
      K.role(i, 'active')
      const heard = code.slice(0, k) + keys[i]
      if (code[k] === keys[i]) {
        k++
        for (let j = 0; j < k; j++) C.role(j, 'found')
        t.step('right', `${keys[i]} is the key it hoped for. Ready: ${code.slice(0, k)}.`, { ready: k })
        if (k === code.length) {
          t.step('open', `The code is complete, and the door opens. No key was looked at twice.`, { ready: k })
          return
        }
        continue
      }
      const hoped = k
      let n = heard.length - 1
      while (n > 0 && !(heard.endsWith(code.slice(0, n)) && n <= code.length)) n--
      k = n
      for (let j = 0; j < k; j++) C.role(j, 'found')
      C.role(hoped, 'compare')
      t.step('wrong', `It hoped for ${code[hoped]} and got ${keys[i]}. The last keys were ${heard}. ${k ? `Do not start again: their end, ${code.slice(0, k)}, is a beginning of the code. So ${k} ${k === 1 ? 'is' : 'are'} still ready.` : 'No end of that begins the code. Start again.'}`, { ready: k })
    }
    K.clear()
    t.step('shut', `The keys are over, and only ${count(k, 'key')} of the code ${k === 1 ? 'is' : 'are'} ready.`, { ready: k })
  },
})

/* ── Borders and periods: how long is the pattern on the ribbon? ── */

export const salWallpaper = scene({
  id: 'sal-wallpaper',
  title: 'How long is the pattern on this ribbon?',
  blurb: 'Lay a copy of the ribbon under it and push the copy to the right, one tile at a time. When everything that overlaps agrees, you have pushed it by one pattern.',
  legend: { found: 'agrees', removed: 'the first difference' },
  inputs: [{ name: 'ribbon', label: 'Ribbon', type: 'string', default: '●▲■●▲■●▲', hint: 'Any signs or letters, up to 10' }],
  pseudo: `
lay a copy exactly under the ribbon          // @init
push the copy one tile to the right
  some pair is different: push again         // @no
  all pairs agree: this is the pattern       // @yes`,
  run: (t, { ribbon }) => {
    const s = [...text(ribbon, 'Ribbon', 2, 10)]
    const n = s.length
    const G = t.grid('ribbon', [s, [...s]], { label: 'the ribbon and its copy', rowLabels: ['ribbon', 'copy'] })
    t.step('init', 'Unpushed, everything agrees. That says nothing yet.', { pushed: 0 })
    for (let k = 1; k <= n; k++) {
      G.clear()
      for (let i = 0; i < n; i++) G.set(1, i, i < k ? '' : s[i - k])
      let bad = -1
      for (let i = k; i < n; i++) {
        if (s[i] !== s[i - k]) {
          bad = i
          break
        }
        G.role(0, i, 'found').role(1, i, 'found')
      }
      if (bad >= 0) {
        G.role(0, bad, 'removed').role(1, bad, 'removed')
        t.step('no', `Pushed by ${k}: ${s[bad]} stands above ${s[bad - k]}. That is no pattern.`, { pushed: k })
        continue
      }
      t.step('yes', k === n ? 'Only now nothing disagrees, because nothing overlaps any more. The ribbon does not repeat at all.' : `Pushed by ${k}: all ${count(n - k, 'tile')} that overlap agree. The pattern is ${s.slice(0, k).join('')}. The part that overlaps is an end and a beginning of the ribbon at once: a border.`, { pushed: k })
      return
    }
  },
})

/* ── Z-function: does the tune sound like its beginning? ── */

export const salTune = scene({
  id: 'sal-tune',
  title: 'When does the tune sound like its beginning?',
  blurb: 'At each note, ask: for how many notes from here on does the tune repeat its own beginning? Long repeats answer later questions for free.',
  legend: { active: 'this note', compare: 'the note it is compared with', window: 'a known copy of the beginning', removed: 'here it differs' },
  inputs: [{ name: 'tune', label: 'Tune', type: 'string', default: 'CDCDGCDCDE', hint: 'Notes A to G, up to 11' }],
  pseudo: `
for each note after the first
  inside a known copy: look the answer up   // @known
  compare with the beginning, note by note  // @listen
  they differ, or the tune ends: write it   // @write
every answer is known                       // @done`,
  run: (t, { tune }) => {
    const s = text(tune, 'Tune', 2, 11).toUpperCase()
    if (/[^A-G]/.test(s)) throw new Error('Use the notes A to G.')
    const n = s.length
    const T = t.array('tune', [...s], { label: 'the tune' })
    const Z = t.array('z', [...s].map((_, i) => (i ? '' : '–')), { label: 'how many notes repeat the beginning' })
    const z = Array.from({ length: n }, () => 0)
    let l = 0
    let r = 0
    let heard = 0
    const paint = (i: number) => {
      T.clear()
      Z.clear()
      for (let j = Math.max(l, i); j < r; j++) T.role(j, 'window')
      Z.role(i, 'active')
    }
    for (let i = 1; i < n; i++) {
      if (i < r) {
        z[i] = Math.min(r - i, z[i - l])
        paint(i)
        T.role(i, 'active').role(i - l, 'compare')
        Z.role(i - l, 'compare')
        Z.set(i, z[i])
        t.step('known', `Note ${i + 1} lies in a copy of the beginning. There it is note ${i - l + 1}, and the answer for that one is ${z[i - l]}. ${z[i] === r - i ? `The copy ends here, so go on listening after it.` : `So here it is ${z[i]} too, and nothing has to be compared.`}`, { compared: heard })
        if (z[i] < r - i) continue
      }
      while (i + z[i] < n && s[z[i]] === s[i + z[i]]) {
        heard++
        z[i]++
      }
      const end = i + z[i]
      if (end < n) heard++
      if (end > r) {
        l = i
        r = end
      }
      paint(i)
      if (z[i]) {
        T.role(i, 'active')
        Z.set(i, z[i])
        t.step('listen', `From note ${i + 1}: ${s.slice(i, end)} is how the tune began.${end < n ? ` Then comes ${s[end]}, and at the beginning it was ${s[z[i]]}.` : ' Then the tune is over.'} Write ${z[i]}.`, { compared: heard })
      } else {
        T.role(i, 'removed').role(0, 'compare')
        Z.set(i, 0)
        t.step('write', `Note ${i + 1} is ${s[i]}, and the tune begins with ${s[0]}. Write 0.`, { compared: heard })
      }
    }
    T.clear()
    Z.clear()
    t.step('done', `${count(heard, 'comparison')} for ${n} notes. No note right of the known copy was ever compared again after it had agreed.`, { compared: heard })
  },
})

/* ── Rolling hash: a number for each word ── */

export const salFingerprints = scene({
  id: 'sal-fingerprints',
  title: 'A number for each word',
  blurb: 'To find equal words quickly, give each word a number, and compare numbers. But which number? A first idea is the sum of the letters (a = 1, b = 2, …).',
  legend: { active: 'worked out now', compare: 'the same number', removed: 'a false alarm', found: 'really equal' },
  inputs: [{ name: 'words', label: 'Words', type: 'string', default: 'sun moon nus sum sun', hint: '3 to 6 words of up to 5 letters' }],
  pseudo: `
add up the letters of each word                // @sum
the same sum: look at the letters              // @check
now let the place count too:
  number so far × 31 + the next letter         // @place
the same number: look at the letters           // @again
most words were never compared by letters      // @done`,
  run: (t, { words }) => {
    const ws = String(words).trim().toLowerCase().split(/\s+/)
    if (ws.length < 3 || ws.length > 6 || ws.some((w) => !/^[a-z]{1,5}$/.test(w))) throw new Error('Use 3 to 6 words of up to 5 letters a to z.')
    const T = t.grid('t', ws.map((w) => [w, '', '']), { label: 'words and their numbers', colLabels: ['word', 'sum', 'by place'] })
    const val = (c: string) => c.charCodeAt(0) - 96
    const sums = ws.map((w) => [...w].reduce((s, c) => s + val(c), 0))
    const nums = ws.map((w) => [...w].reduce((s, c) => s * 31 + val(c), 0))
    ws.forEach((_, i) => T.set(i, 1, sums[i]))
    t.step('sum', `The sum of the letters. ${ws[0]}: ${[...ws[0]].map(val).join(' + ')} = ${sums[0]}.`, { looked: 0 })
    let looked = 0
    const pairs = (num: number[], col: number, id: string) => {
      let bad = 0
      for (let i = 0; i < ws.length; i++)
        for (let j = i + 1; j < ws.length; j++) {
          if (num[i] !== num[j]) continue
          looked++
          const same = ws[i] === ws[j]
          if (!same) bad++
          T.clear()
          for (const r of [i, j]) T.role(r, 0, same ? 'found' : 'removed').role(r, col, 'compare')
          t.step(id, same ? `Rows ${i + 1} and ${j + 1} have the same number, ${num[i]}. The letters agree: ${ws[i]} twice.` : `Rows ${i + 1} and ${j + 1} both have ${num[i]}, but ${ws[i]} is not ${ws[j]}. A false alarm.`, { looked })
        }
      return bad
    }
    const bad = pairs(sums, 1, 'check')
    T.clear()
    ws.forEach((_, i) => T.set(i, 2, nums[i]))
    T.role(0, 2, 'active')
    t.step('place', `${bad ? 'A sum does not notice the order of the letters.' : 'A sum would not notice if letters changed places.'} So let the place count, as in our numbers: 352 is not 253. For each letter, take the number so far times 31, plus the letter.`, { looked })
    const after = pairs(nums, 2, 'again')
    T.clear()
    t.step('done', `${after ? 'A few false alarms are left.' : 'No false alarm is left.'} For long texts these numbers get huge, so only a remainder is kept. Then two different texts can meet again, and a last look at the letters makes sure.`, { looked })
  },
})

/* ── Manacher: folding a string of beads ── */

export const salBeads = scene({
  id: 'sal-beads',
  title: 'Folding a string of beads',
  blurb: 'Fold the beads at one bead. The two halves then lie one above the other. As long as the beads agree, the piece looks the same from both ends.',
  legend: { active: 'the fold', found: 'agree', removed: 'the first difference', window: 'the longest mirrored piece' },
  inputs: [{ name: 'beads', label: 'Beads', type: 'string', default: 'RBGBRYR', hint: 'Letters for colours, up to 9' }],
  pseudo: `
for each bead
  fold there, and compare the halves outwards   // @fold
the longest mirrored piece                      // @done`,
  run: (t, { beads }) => {
    const s = text(beads, 'Beads', 3, 9).toUpperCase()
    const n = s.length
    const A = t.array('beads', [...s], { label: 'the beads' })
    const F = t.grid('fold', [Array.from({ length: n }, () => ''), Array.from({ length: n }, () => '')], { label: 'folded', rowLabels: ['right', 'left'] })
    let best = [0, 0]
    let looks = 0
    for (let c = 0; c < n; c++) {
      A.clear()
      F.clear()
      let k = 0
      while (c - k - 1 >= 0 && c + k + 1 < n && s[c - k - 1] === s[c + k + 1]) k++
      for (let j = 0; j < n; j++) {
        F.set(0, j, s[c + j] ?? '')
        F.set(1, j, s[c - j] ?? '')
      }
      for (let j = 1; j <= k; j++) F.role(0, j, 'found').role(1, j, 'found')
      const differs = c - k - 1 >= 0 && c + k + 1 < n
      if (differs) F.role(0, k + 1, 'removed').role(1, k + 1, 'removed')
      F.role(0, 0, 'active')
      A.role(c, 'active')
      looks += k + (differs ? 1 : 0)
      if (k > best[1]) best = [c, k]
      t.step('fold', `Fold at bead ${c + 1} (${s[c]}). ${k ? `${count(k, 'pair')} ${k === 1 ? 'agrees' : 'agree'}` : 'No pair agrees'}${differs ? `, then ${s[c + k + 1]} lies on ${s[c - k - 1]}.` : ', and then one half is used up.'}${k ? ` Mirrored piece: ${s.slice(c - k, c + k + 1)}.` : ''}`, { compared: looks })
    }
    A.clear()
    F.clear()
    for (let j = best[0] - best[1]; j <= best[0] + best[1]; j++) A.role(j, 'window')
    t.step('done', `The longest one is ${s.slice(best[0] - best[1], best[0] + best[1] + 1)}. Look at it again: its right half is its left half in a mirror. So folds in the right half were known already. (A fold between two beads is possible too.)`, { compared: looks })
  },
})

/* ── Suffix array: a phone book of endings ── */

export const salPhoneBook = scene({
  id: 'sal-phone-book',
  title: 'A phone book made of endings',
  blurb: 'Write down the text from each letter to its end, and sort these endings. A word that occurs in the text is the beginning of one of them. So open the list in the middle.',
  legend: { active: 'opened here', window: 'it can still be here', found: 'begins with the word' },
  inputs: [
    { name: 'text', label: 'Text', type: 'string', default: 'ananas' },
    { name: 'word', label: 'Word to find', type: 'string', default: 'nas' },
  ],
  pseudo: `
write down every ending of the text              // @write
sort them, once                                   // @sort
open the list in the middle of what is left       // @open
  it begins with the word: found                  // @found
nothing is left: the word is not in the text      // @none`,
  run: (t, inp) => {
    const s = text(inp.text, 'Text', 3, 8).toLowerCase()
    const w = text(inp.word, 'Word to find', 1, 8).toLowerCase()
    const at = [...s].map((_, i) => i)
    const G = t.grid('g', at.map((i) => [s.slice(i), i + 1]), { label: 'endings, and the letter where each starts', colLabels: ['ending', 'from'] })
    t.step('write', `${s} has ${s.length} endings, one from each letter.`, { opened: 0 })
    at.sort((a, b) => (s.slice(a) < s.slice(b) ? -1 : 1))
    at.forEach((i, r) => {
      G.set(r, 0, s.slice(i))
      G.set(r, 1, i + 1)
    })
    t.step('sort', `Sorted as in a phone book. Every search from now on can use this order. We look for ${show(w)}.`, { opened: 0 })
    let lo = 0
    let hi = s.length - 1
    let opened = 0
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      const e = s.slice(at[mid])
      opened++
      G.clear()
      for (let r = lo; r <= hi; r++) G.role(r, 0, 'window')
      if (e.startsWith(w)) {
        G.role(mid, 0, 'found')
        t.step('found', `${show(e)} begins with ${show(w)}. So the word stands at letter ${at[mid] + 1} of the text. The list was opened ${opened === 1 ? 'once' : `${opened} times`}.`, { opened })
        return
      }
      G.role(mid, 0, 'active')
      const later = e < w
      t.step('open', `Open at ${show(e)}. ${show(w)} comes ${later ? 'after' : 'before'} it, so the ${later ? 'upper' : 'lower'} part is out.`, { opened })
      if (later) lo = mid + 1
      else hi = mid - 1
    }
    G.clear()
    t.step('none', `Nothing is left, so ${show(w)} is not in the text. The list was opened ${count(opened, 'time')}.`, { opened })
  },
})

/* ── Aho-Corasick: many words, one reading ── */

export const salFilter = scene({
  id: 'sal-filter',
  title: 'Many words, one reading',
  blurb: 'Several words are not allowed in a message. Read the message once. After each letter, remember the longest ending that could still become one of them.',
  legend: { active: 'the letter read now', window: 'the ending we remember', found: 'a word is complete' },
  inputs: [
    { name: 'message', label: 'Message', type: 'string', default: 'starcart' },
    { name: 'words', label: 'Words', type: 'string', default: 'tar cart art car', hint: 'Up to 5 words' },
  ],
  pseudo: `
word by word would read the message many times   // @init
read one letter
  keep the longest ending that begins a word      // @read
  a word ends exactly here: report it             // @hit
the message was read once                         // @done`,
  run: (t, inp) => {
    const m = text(inp.message, 'Message', 2, 10).toLowerCase()
    const ws = String(inp.words).trim().toLowerCase().split(/[\s,]+/)
    if (ws.length > 5 || ws.some((w) => !/^[a-z]{1,6}$/.test(w))) throw new Error('Use up to 5 words of up to 6 letters.')
    const M = t.array('m', [...m], { label: 'the message' })
    const W = t.array('w', ws, { label: 'the words' })
    t.step('init', `${count(ws.length, 'word')}. One search for each would read the ${m.length} letters again and again, ${ws.length * m.length} letters in all.`, { read: 0 })
    const hits: string[] = []
    let end = ''
    for (let i = 0; i < m.length; i++) {
      end += m[i]
      while (end && !ws.some((w) => w.startsWith(end))) end = end.slice(1)
      M.clear()
      W.clear()
      for (let j = i - end.length + 1; j < i; j++) M.role(j, 'window')
      M.role(i, 'active')
      const now = ws.filter((w) => m.slice(0, i + 1).endsWith(w))
      const could = ws.find((w) => w.startsWith(end))
      if (now.length) {
        hits.push(...now)
        ws.forEach((w, j) => now.includes(w) && W.role(j, 'found'))
        t.step('hit', `Letter ${m[i]}: ${now.join(' and ')} ${now.length > 1 ? 'end' : 'ends'} here.${end ? ` Remember ${show(end)} and read on.` : ''}`, { read: i + 1, found: hits.length })
      } else t.step('read', end ? `Letter ${m[i]}: the longest useful ending is ${show(end)}, because of ${could}.` : `Letter ${m[i]}: no word begins like this. Remember nothing.`, { read: i + 1, found: hits.length })
    }
    M.clear()
    W.clear()
    t.step('done', `Found: ${hits.join(', ') || 'none'}. Each letter was read once. With 10,000 words it would still be ${m.length} letters.`, { read: m.length, found: hits.length })
  },
})

export const scenes = [salKeypad, salWallpaper, salTune, salFingerprints, salBeads, salPhoneBook, salFilter]
