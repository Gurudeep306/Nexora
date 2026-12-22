/* General Aptitude, verbal and statement questions. Written items live in ga-verbal-data*.mjs. */
import { F, R, range } from '../lib.mjs'
import * as D from './ga-verbal-data.mjs'
import { ORDERS } from './ga-verbal-data2.mjs'

const s = 'ga'
const V = { s, tp: 'verbal' }

/* ── Parser: any malformed item stops the build ── */
const blocks = (name, txt) => txt.trim().split(/\n\s*\n/).map((b, i) => ({ lines: b.split('\n').map((l) => l.trim()), at: `${name} item ${i + 1} (${b.slice(0, 40)}…)` }))
const die = (at, m) => { throw new Error(`${at}: ${m}`) }
const sentence = (at, x) => (/[.!?”"’']$/.test(x) ? x : die(at, `text must end like a sentence: ${x}`))
function option(at, line) {
  const m = line.match(/^[+-] (P = .+?; Q = .+?) = (.+)$/) ?? line.match(/^[+-] (.+?) = (.+)$/)
  if (!m) die(at, `bad option line: ${line}`)
  return [m[1], sentence(at, m[2])]
}
function parse(name, txt, kinds = '') {
  const items = blocks(name, txt).map(({ lines, at }) => {
    const it = { kind: '', at }
    let ls = lines
    if (ls[0][0] === '@') { it.kind = ls[0].slice(1); ls = ls.slice(1) }
    const q = ls.findIndex((l) => l.startsWith('? '))
    if (q < 1) die(at, 'no text before the "?" line')
    it.text = ls.slice(0, q).join('\n\n')
    const pre = it.text.match(/^(\w)\| /)
    if (pre) { it.kind = pre[1]; it.text = it.text.slice(3) }
    if (it.kind && !kinds.split(' ').includes(it.kind)) die(at, `unknown kind ${it.kind}`)
    it.why = sentence(at, ls[q].slice(2))
    const rest = ls.slice(q + 1)
    if (it.kind === 'pq') {
      if (rest.length !== 2) die(at, 'needs P and Q')
      it.pq = rest.map((l, i) => {
        const m = l.match(/^([PQ]) (true|false) \| (.+?) \| (.+)$/)
        if (!m || m[1] !== 'PQ'[i]) die(at, `bad line: ${l}`)
        return { v: m[2] === 'true', t: sentence(at, m[3]), why: sentence(at, m[4]) }
      })
      return it
    }
    const good = rest.filter((l) => l.startsWith('+ '))
    const bad = rest.filter((l) => l.startsWith('- '))
    if (good.length !== 1 || bad.length !== 3 || rest.length !== 4) die(at, `needs one + and three - lines, has ${good.length} and ${bad.length} of ${rest.length}`)
    it.c = option(at, good[0])
    it.w = bad.map((l) => option(at, l))
    if (new Set([it.c, ...it.w].map((o) => o[0].toLowerCase())).size !== 4) die(at, 'repeated option')
    return it
  })
  if (new Set(items.map((i) => i.text)).size !== items.length) die(name, 'two items share a text')
  return items
}
function parseOrders(txt) {
  return blocks('ORDERS', txt).map(({ lines, at }) => {
    if (lines.length % 2 === 0) die(at, 'must end with a sentence')
    const sent = lines.filter((_, i) => i % 2 === 0).map((l) => (l.startsWith('>') ? die(at, `link in place of a sentence: ${l}`) : sentence(at, l)))
    const link = lines.filter((_, i) => i % 2).map((l) => (/^> /.test(l) && l.includes('{a}') && l.includes('{b}') ? sentence(at, l.slice(2)) : die(at, `bad link: ${l}`)))
    if (sent.length < 4 || sent.length > 5) die(at, `${sent.length} sentences`)
    return { sent, link }
  })
}
const L = {
  words: parse('WORDS', D.WORDS), preps: parse('PREPS', D.PREPS), verbs: parse('VERBS', D.VERBS),
  analogy: parse('ANALOGY', D.ANALOGY, 'a d q r'), intensity: parse('INTENSITY', D.INTENSITY),
  syn: parse('SYNONYMS', D.SYNONYMS, 's g'), ant: parse('ANTONYMS', D.ANTONYMS, 'n'),
  cf: parse('COUNTERFACTUAL', D.COUNTERFACTUAL), pass: parse('PASSAGES', D.PASSAGES, 'pq not sum'),
  orders: parseOrders(ORDERS),
}
if (process.argv[1]?.endsWith('try.mjs')) console.log('verbal items:', Object.entries(L).map(([k, v]) => `${k} ${v.length}`).join(', '))

const take = (r, xs) => (typeof r.item === 'number' ? xs[r.item % xs.length] : r.pick(xs))
const low = (x) => x[0].toLowerCase() + x.slice(1)
const wrongs = (it) => it.w.map(([a, b]) => `- *${a}*: ${b}`).join('\n')
/** The sentence with its blanks filled by "x", "x / y" or "x, y". */
const fill = (t, opt) => {
  const parts = t.match(/______/g).length === 1 ? [opt] : opt.split(/ \/ |, /)
  let i = 0
  const out = t.replace(/______/g, () => `**${parts[i++]}**`)
  if (i !== parts.length) throw new Error(`blanks and words differ: ${t} (${opt})`)
  return out
}
const list = (id, xs, f, make) => F({ ...V, id, items: xs.length, ...f, gen: (r) => { const it = take(r, xs); return { mcq: { c: it.c, w: it.w }, ...make(it, r) } } })

/* ── Blanks ── */
for (const it of [...L.words, ...L.preps, ...L.verbs, ...L.intensity]) for (const o of [it.c, ...it.w]) fill(it.text, o[0])
list('ga-word-blank', L.words, { m: 1, w: 3.2, tpl: 'ga.blank', tags: ['sentence-completion', 'vocabulary'], basis: ['cse-2025-2-ga-1', 'cse-2020-ga-2', 'cse-2018-ga-2'] }, (it) => ({
  t: `${it.text}\n\nSelect the most appropriate option to complete the above sentence.`,
  ap: 'Find the words in the sentence that decide the meaning of the blank. Predict a meaning first, and only then look at the options.',
  con: ['Context clues', 'Word meaning'],
  st: [['Find the clue in the sentence', it.why], ['Match the clue with an option', it.c[1]], ['Read the whole sentence again', `${fill(it.text, it.c[0])}\n\nThe sentence is now complete and consistent. Each of the other options breaks the clue found above.`]],
}))
list('ga-prepositions', L.preps, { m: 1, w: 2, tpl: 'ga.blank', tags: ['prepositions', 'phrasal-verbs'], basis: ['cse-2020-ga-1', 'cse-2021-2-ga-1'] }, (it) => ({
  t: `${it.text}\n\nSelect the most appropriate option to complete the above sentence.`,
  ap: 'Treat each blank separately. Ask which preposition or particle the neighbouring verb, noun or adjective takes, then keep the option that is right in every blank.',
  con: ['Prepositions', 'Phrasal verbs'],
  st: [['See what each blank needs', it.why], ['Choose the words that fit', it.c[1]], ['Read the whole sentence again', fill(it.text, it.c[0])]],
  pit: ['An option with one right word and one wrong word is still wrong. Check every blank.'],
}))
list('ga-grammar', L.verbs, { m: 1, w: 2, tpl: 'ga.blank', tags: ['grammar', 'tenses'], basis: ['cse-2017-1-ga-56', 'cse-2019-ga-1', 'cse-2025-1-ga-1'] }, (it) => ({
  t: `${it.text}\n\nSelect the grammatically correct option to complete the above sentence.`,
  ap: 'Find the word that controls the blank: the true subject, the time expression or the noun that follows. Then apply the rule for that word.',
  con: ['English grammar', 'Agreement and tense'],
  st: [['Find the word that controls the blank', it.why], ['Apply the rule', it.c[1]], ['Read the whole sentence again', fill(it.text, it.c[0])]],
}))

/* ── Pairs ── */
const STEM = {
  a: (t) => `${t}\n\nSelect the correct option to complete the analogy.`,
  d: (t) => `${t}\n\nWhich one of the following options maintains a similar logical relation in the above sentence?`,
  q: (t) => `${t}\n\nChoose the $P$ and $Q$ combination from the options below to form a meaningful analogy.`,
  r: (t) => `${t}\n\nWhich one of the following pairs has the most similar logical relation to the pair given above?`,
}
list('ga-analogy', L.analogy, { m: 1, w: 4, tpl: 'ga.pairs', tags: ['analogy', 'verbal-aptitude'], basis: ['cse-2025-2-ga-2', 'cse-2026-2-ga-6', 'cse-2021-1-ga-5', 'cse-2020-ga-3'] }, (it) => ({
  t: STEM[it.kind](it.text),
  ap: 'Say the relation of the complete pair as a short sentence. Then test each option with the same sentence, in the same order.',
  con: ['Analogy', 'Relation between words'],
  st: [['State the relation', it.why], ['Apply it to the options', it.c[1]], ['See why the others fail', wrongs(it)]],
  pit: ['A word that is only connected with the topic is not enough. The relation itself must be the same.'],
}))
list('ga-intensity', L.intensity, { m: 1, w: 3, tpl: 'ga.pairs', tags: ['analogy', 'vocabulary'], basis: ['cse-2024-1-ga-1', 'cse-2024-2-ga-1'] }, (it) => {
  const [a, b] = it.text.split(' | ')
  if (!b) throw new Error(`${it.at}: needs two scales`)
  return {
    t: `If ‘→’ denotes increasing order of intensity, then the meaning of the words [${a}] is analogous to [${b}].\n\nWhich one of the given options is appropriate to fill the blank?`,
    ap: 'Place the two given words on a scale of strength. The missing word must lie between them, on the same scale and in the same direction.',
    con: ['Degrees of meaning', 'Analogy'],
    st: [['Read the given scale', it.why], ['Place the missing word', it.c[1]], ['Check the completed scale', `[${fill(b, it.c[0])}] rises step by step, like [${a}].`]],
  }
})

/* ── Vocabulary ── */
const VOC = {
  s: (w, x) => [`${x}\n\nThe word closest in meaning to ‘**${w}**’ as used in the above sentence is`, 'A synonym must have the same meaning as the word in this sentence, not only a related meaning or a similar form.'],
  n: (w, x) => [`${x}\n\nThe word most nearly opposite in meaning to ‘**${w}**’ as used in the above sentence is`, 'Fix the meaning that the word has in the sentence. Then look for its opposite on the same scale, and set aside the synonym that is placed among the options.'],
}
list('ga-synonym', L.syn, { m: 1, w: 1.6, tpl: 'ga.vocab', tags: ['synonym', 'vocabulary'], basis: ['cse-2026-2-ga-1', 'cse-2025-1-ga-2'] }, (it) => {
  const [w, x] = it.text.split(' | ')
  const [t, ap] = it.kind === 'g' ? [`${it.text}, ______\n\nFill the blank by choosing a word with a meaning similar to that of the words given above.`, 'Find the meaning that all the given words share. The missing word must have that same meaning.'] : VOC.s(w, x)
  if (it.kind === 's' && !x?.toLowerCase().includes(w.slice(0, -1).toLowerCase())) throw new Error(`${it.at}: the word is not in its sentence`)
  return { t, ap, con: ['Synonyms', 'Word meaning'], st: [['Fix the meaning', it.why], ['Find the word with the same meaning', it.c[1]], ['Set the other options aside', wrongs(it)]] }
})
list('ga-antonym', L.ant, { m: 1, w: 1.4, tpl: 'ga.vocab', tags: ['antonym', 'vocabulary'], basis: ['cse-2026-1-ga-1'] }, (it) => {
  const [w, x] = it.text.split(' | ')
  const [t, ap] = it.kind ? VOC.n(w, x) : [it.text, 'Break the word into its parts to recall its meaning, and then look for the opposite of that meaning.']
  return { t, ap, con: ['Antonyms', 'Word meaning'], st: [['Fix the meaning', it.why], ['Find the opposite', it.c[1]], ['Set the other options aside', wrongs(it)]], pit: ['A synonym of the given word is often among the options. Read the question once more before you answer.'] }
})

/* ── Passages ── */
const ASK = {
  '': 'Based only on the above passage, which one of the following statements can be inferred?',
  not: 'Based only on the above passage, which one of the following statements can NOT be inferred?',
  sum: 'Which one of the following options best summarises the above passage?',
}
F({
  ...V, id: 'ga-passage', items: L.pass.length, m: 2, w: 6, tpl: 'ga.passage', tags: ['reading-comprehension', 'inference'], basis: ['cse-2026-1-ga-6', 'cse-2022-ga-6', 'cse-2021-2-ga-6', 'cse-2020-ga-6'],
  gen(r) {
    const it = take(r, L.pass)
    const con = ['Reading comprehension', 'Inference']
    const pit = ['Do not use what you know from outside. An option can be true in the world and still not follow from the passage.']
    if (it.kind === 'pq') {
      const [p, q] = it.pq
      const name = (a, b) => (a && b ? 'Both P and Q' : a ? 'Only P' : b ? 'Only Q' : 'Neither P nor Q')
      const why = (a, b) => (a === p.v && b === q.v ? `P: ${p.why} Q: ${q.why}` : a !== p.v ? `This ${a ? 'accepts' : 'leaves out'} P. ${p.why}` : `This ${b ? 'accepts' : 'leaves out'} Q. ${q.why}`)
      const all = [[true, true], [true, false], [false, true], [false, false]]
      const o = (x) => [name(...x), why(...x)]
      return {
        t: `${it.text}\n\nConsider the following statements.\n\n**P:** ${p.t}\n\n**Q:** ${q.t}\n\nBased only on the above passage, which of the statements can be inferred?`,
        mcq: { c: o([p.v, q.v]), w: all.filter((x) => x[0] !== p.v || x[1] !== q.v).map(o) },
        ap: 'Test each statement alone against the passage. It can be inferred only if the text supports every part of it.', con, pit,
        st: [['Find the lines that matter', it.why], ['Test statement P', `${p.why} So P ${p.v ? 'can' : 'cannot'} be inferred.`], ['Test statement Q', `${q.why} So Q ${q.v ? 'can' : 'cannot'} be inferred.`]],
      }
    }
    return {
      t: `${it.text}\n\n${ASK[it.kind]}`, mcq: { c: it.c, w: it.w }, con, pit,
      ap: { '': 'Look for the option that the passage supports fully. Reject options that go further than the text, reverse it, or bring in something new.', not: 'Find support in the passage for each option. The answer is the one option without support.', sum: 'A summary must cover the main point of the whole passage. Reject options that keep only one detail or change the claim.' }[it.kind],
      st: [['Find the lines that matter', it.why], [it.kind === 'not' ? 'The option without support' : 'The option that fits', `*${it.c[0]}* ${it.c[1]}`], [it.kind === 'not' ? 'The other three have support' : 'Reject the other three', wrongs(it)]],
    }
  },
})
list('ga-counterfactual', L.cf, { m: 2, w: 1.5, tpl: 'ga.argument', tags: ['inference', 'grammar'], basis: ['cse-2025-2-ga-6', 'cse-2016-1-ga-3'] }, (it) => ({
  t: `${it.text}\n\nBased only on the above sentence, which one of the following options is the logically correct inference?`,
  ap: 'Decide what the form of the sentence says about the facts. Unreal conditions tell us that something did not happen or is not so.',
  con: ['Unreal conditions', 'Inference'],
  st: [['Read the form of the sentence', it.why], ['Draw the inference', `*${it.c[0]}* ${it.c[1]}`], ['Reject the other three', wrongs(it)]],
  pit: ['Keep apart what the speaker imagines and what really happened.'],
}))

/* ── Order of sentences ── */
F({
  ...V, id: 'ga-order', items: L.orders.length, m: 2, w: 2.2, tpl: 'ga.order', tags: ['reading-comprehension', 'verbal-aptitude'], basis: ['cse-2024-2-ga-6', 'cse-2023-ga-8'],
  gen(r) {
    const { sent, link } = take(r, L.orders)
    const n = sent.length
    const names = 'PQRST'.slice(0, n).split('')
    let lab
    do lab = r.shuffle(names); while (lab.join('') === names.join('')) // lab[i] = label of the i-th sentence of the story
    const right = lab.join('')
    const say = (i) => link[i].replaceAll('{a}', `**${lab[i]}**`).replaceAll('{b}', `**${lab[i + 1]}**`)
    const inv = (o) => range(0, n - 2).filter((i) => o.indexOf(lab[i]) > o.indexOf(lab[i + 1]))
    const near = new Set()
    // Likely mistakes: two neighbours exchanged, or one sentence moved.
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = [...lab]; const [y] = x.splice(i, 1); x.splice(j, 0, y); near.add(x.join('')) }
    near.delete(right)
    const w = r.shuffle([...near]).slice(0, 3)
    return {
      t: `Sequence the following sentences in a coherent passage.\n\n${names.map((x) => `**${x}:** ${sent[lab.indexOf(x)]}`).join('\n\n')}`,
      mcq: { c: [right, 'Every sentence follows the one that it refers to.'], w: w.map((o) => [o, say(inv(o)[0])]) },
      ap: 'Look for words that point backwards, such as "this", "they", "therefore" or a repeated noun with "the". Each one fixes which sentence must come first.',
      con: ['Coherence', 'Reference words'],
      st: [
        ['Find the opening sentence', `**${lab[0]}** can stand alone: it introduces its subject and points to nothing before it. Every other sentence refers back to something.`],
        ['Follow the links', link.map((_, i) => `- ${say(i)}`).join('\n')],
        ['Write the order', `The chain of links is ${lab.join(' → ')}, so the order is **${right}**.`],
      ],
      sc: 'Two sure links are usually enough. Strike out every option that breaks one of them.',
      chk: () => w.every((o) => inv(o).length > 0) && inv(right).length === 0,
    }
  },
})

/* ── Statements and conclusions, decided over every Venn-region model ── */
const TERMS = [
  ['poet', 'singer', 'dancer', 'painter'], ['doctor', 'swimmer', 'traveller', 'chess player'], ['student', 'gardener', 'cyclist', 'guitarist'], ['engineer', 'runner', 'photographer', 'cook'],
  ['clerk', 'actor', 'reader', 'climber'], ['farmer', 'drummer', 'weaver', 'archer'], ['lawyer', 'cricketer', 'blogger', 'skater'], ['nurse', 'violinist', 'rower', 'baker'],
  ['tailor', 'juggler', 'wrestler', 'potter'], ['pilot', 'golfer', 'novelist', 'sailor'],
]
const pl = (x) => (x.endsWith('s') ? x : `${x}s`)
const FORMS = {
  A: { say: (a, b) => `All ${pl(a)} are ${pl(b)}.`, ok: (m, a, b) => !m.some((g) => g >> a & 1 && !(g >> b & 1)) },
  E: { say: (a, b) => `No ${a} is a ${b}.`.replace(/ a ([aeiou])/, ' an $1'), ok: (m, a, b) => !m.some((g) => g >> a & 1 && g >> b & 1) },
  I: { say: (a, b) => `Some ${pl(a)} are ${pl(b)}.`, ok: (m, a, b) => m.some((g) => g >> a & 1 && g >> b & 1) },
  O: { say: (a, b) => `Some ${pl(a)} are not ${pl(b)}.`, ok: (m, a, b) => m.some((g) => g >> a & 1 && !(g >> b & 1)) },
}
/** Truth over all models: which kinds of person exist. Universal statements forbid kinds; the rest needs members. */
function follows(n, prem, con) {
  const uni = prem.filter((p) => 'AE'.includes(p[0]))
  const kinds = range(1, 2 ** n - 1).filter((g) => uni.every(([f, a, b]) => FORMS[f].ok([g], a, b)))
  let models = 0
  let best = null
  for (let bits = 1; bits < 2 ** kinds.length; bits++) {
    const m = kinds.filter((_, i) => bits >> i & 1)
    if (!range(0, n - 1).every((t) => m.some((g) => g >> t & 1)) || !prem.every(([f, a, b]) => FORMS[f].ok(m, a, b))) continue
    models++
    if (!FORMS[con[0]].ok(m, con[1], con[2]) && (!best || m.length < best.length)) best = m
  }
  return { models, best }
}
/** A chain of single steps that proves a conclusion, or null. */
function proof(n, N, prem, [f, a, b]) {
  const want = { A: [[a, 1], [b, 1]], E: [[a, 1], [b, 0]], I: [[a, 1], [b, 1]], O: [[a, 1], [b, 0]] }[f]
  const seeds = 'AE'.includes(f)
    ? [{ k: [[a, 1]], t: `Take any ${N[a]}.` }, ...(f === 'E' ? [{ k: [[b, 1]], t: `Take any ${N[b]}.`, goal: [[b, 1], [a, 0]] }] : [])]
    : [...prem.flatMap(([g, x, y], i) => ('IO'.includes(g) ? [{ k: [[x, 1], [y, g === 'I' ? 1 : 0]], t: `Statement ${i + 1} gives a person who is ${an(N[x])} ${g === 'I' ? `and ${an(N[y])}` : `but not ${an(N[y])}`}.` }] : [])),
      ...range(0, n - 1).map((x) => ({ k: [[x, 1]], t: `There is at least one ${N[x]}.` }))]
  let win = null
  for (const sd of seeds) {
    const kn = new Map(sd.k)
    const how = []
    for (let ch = true; ch;) {
      ch = false
      prem.forEach(([g, x, y], i) => {
        const put = (from, v, to, u) => { if (kn.get(from) === v && !kn.has(to)) { kn.set(to, u); how.push(`by Statement ${i + 1}, this person is ${u ? '' : 'not '}${an(N[to])}`); ch = true } }
        if (g === 'A') { put(x, 1, y, 1); put(y, 0, x, 0) }
        if (g === 'E') { put(x, 1, y, 0); put(y, 1, x, 0) }
      })
      if ((sd.goal ?? want).every(([t, v]) => kn.get(t) === v)) { const o = `${sd.t}${how.length ? ` Then ${how.join('; then ')}.` : ''}`; if (!win || o.length < win.length) win = o; break }
    }
  }
  return win && `${win} So the conclusion follows.`
}
const an = (x) => `${/^[aeiou]/.test(x) ? 'an' : 'a'} ${x}`
const both = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const counter = (N, m) => `It does not follow. Suppose that the people are only of these kinds: ${m.map((g) => { const y = N.filter((_, i) => g >> i & 1); return `someone who is ${both(y.map(an))}${y.length < N.length ? ' only' : ''}` }).join('; ')}. All the statements are true here, but the conclusion is false.`
/** Random statements along a chain of terms, plus conclusions with both kinds of verdict. */
function syllogism(r, n, nc, want) {
  const N = r.shuffle(r.pick(TERMS)).slice(0, n)
  for (let go = 0; go < 60; go++) {
    const path = r.shuffle(range(0, n - 1))
    const prem = r.shuffle(range(0, n - 2)).map((i) => { const [a, b] = r.bool(0.7) ? [path[i], path[i + 1]] : [path[i + 1], path[i]]; return [r.pick(['A', 'A', 'A', 'E', 'I', 'I', 'O']), a, b] })
    if (!prem.some((p) => 'AE'.includes(p[0]))) continue
    const cand = []
    for (const f of 'AEIO') for (const a of range(0, n - 1)) for (const b of range(0, n - 1)) if (a !== b && (f === 'A' || f === 'O' || a < b)) {
      if (prem.some((p) => p[0] === f && ((p[1] === a && p[2] === b) || ('EI'.includes(f) && p[1] === b && p[2] === a)))) continue
      cand.push([f, a, b])
    }
    const done = r.shuffle(cand).map((c) => ({ c, ...follows(n, prem, c) }))
    if (!done[0].models) continue
    // At least one conclusion should join terms that no single statement joins.
    const joined = (c) => prem.some((p) => [p[1], p[2]].includes(c[1]) && [p[1], p[2]].includes(c[2]))
    const yes = done.filter((d) => !d.best).map((d) => ({ ...d, v: true, why: proof(n, N, prem, d.c) })).filter((d) => d.why).sort((x, y) => joined(x.c) - joined(y.c))
    const no = done.filter((d) => d.best && d.best.length <= 3).map((d) => ({ ...d, v: false, why: counter(N, d.best) }))
    const pairs = (xs) => xs.filter((x, i) => xs.findIndex((y) => y.c[0] === x.c[0] && [y.c[1], y.c[2]].sort().join() === [x.c[1], x.c[2]].sort().join()) === i)
    const [Y, X] = [pairs(yes), pairs(no)]
    if (Y.length < want || X.length < nc - want || (want && joined(Y[0].c))) continue
    return { N, prem, cons: r.shuffle([...Y.slice(0, want), ...X.slice(0, nc - want)]) }
  }
  return null
}
const say = (N, [f, a, b]) => FORMS[f].say(N[a], N[b])
const ROM = ['I', 'II', 'III']
const NOTE = 'Assume that at least one person of each kind named in the statements exists.'

/* One conditional sentence: p → q, with the clauses and their negatives. */
const CONDS = [
  ['the river floods', 'the river does not flood', 'the ferry stops', 'the ferry does not stop'], ['the bell rings', 'the bell does not ring', 'the gate is open', 'the gate is not open'], ['the lamp is red', 'the lamp is not red', 'the machine is idle', 'the machine is not idle'],
  ['Tara is at home', 'Tara is not at home', 'the porch light is on', 'the porch light is not on'], ['the baker is awake', 'the baker is not awake', 'the oven is hot', 'the oven is not hot'], ['the tide is high', 'the tide is not high', 'the beach is closed', 'the beach is not closed'],
  ['the coach is angry', 'the coach is not angry', 'the players run extra laps', 'the players do not run extra laps'], ['it is snowing', 'it is not snowing', 'the pass is shut', 'the pass is not shut'], ['the wind is strong', 'the wind is not strong', 'the kites are flying', 'the kites are not flying'],
  ['the judge enters', 'the judge does not enter', 'everyone stands up', 'not everyone stands up'], ['the mangoes are ripe', 'the mangoes are not ripe', 'the parrots come', 'the parrots do not come'], ['the store holds a sale', 'the store does not hold a sale', 'the car park is full', 'the car park is not full'],
  ['the tank is empty', 'the tank is not empty', 'the alarm sounds', 'the alarm does not sound'], ['the dog barks', 'the dog does not bark', 'the baby wakes up', 'the baby does not wake up'], ['the match is on', 'the match is not on', 'the streets are quiet', 'the streets are not quiet'],
  ['the captain is on board', 'the captain is not on board', 'the flag is raised', 'the flag is not raised'], ['the exam is near', 'the exam is not near', 'the library is crowded', 'the library is not crowded'], ['the moon is full', 'the moon is not full', 'the wolves howl', 'the wolves do not howl'],
]
const cap = (x) => x[0].toUpperCase() + x.slice(1)
function conditional(r) {
  const [p, np, q, nq] = r.pick(CONDS)
  const form = r.pick([[`When ${p}, ${q}.`, 'when'], [`If ${p}, then ${q}.`, 'if'], [`${cap(p)} only if ${q}.`, 'only'], [`Whenever ${p}, ${q}.`, 'when'], [`Unless ${q}, ${np}.`, 'unless']])
  // Options as truth functions of (p, q).
  const O = [
    [`If ${nq}, then ${np}.`, (a, b) => b || !a, `This is the contrapositive. If "${p}" always brings "${q}", then without the second there cannot be the first.`],
    [`If ${q}, then ${p}.`, (a, b) => !b || a, `This is the converse. The statement does not say that nothing else can bring about "${q}".`],
    [`If ${np}, then ${nq}.`, (a, b) => a || !b, `This is the inverse. The statement says nothing about the case in which ${np}.`],
    [`It is never the case that ${p} and ${q} at the same time.`, (a, b) => !(a && b), 'The statement does not say this. On the contrary, the two go together whenever the first is true.'],
    [`It is possible that ${p} while ${nq}.`, null, 'The statement rules out exactly this case.'],
  ]
  const [c, conv, inv] = O
  const cases = [[1, 1], [1, 0], [0, 1], [0, 0]].map(([a, b]) => [!!a, !!b])
  const allowed = cases.filter(([a, b]) => !a || b)
  const last = r.pick([O[3], O[4]])
  return {
    t: `‘${form[0]}’\n\nBased only on this sentence, which one of the following options is necessarily true?`,
    mcq: { c: [c[0], c[2]], w: [conv, inv, last].map((x) => [x[0], x[2]]) },
    ap: 'Write the sentence as an implication from a first part to a second part. Only the contrapositive is certain. The converse and the inverse are not.',
    con: ['Conditional statement', 'Contrapositive'],
    st: [
      ['Write it as an implication', `Let $p$ be "${p}" and $q$ be "${q}". ${{ when: 'The sentence says that $q$ holds in every case in which $p$ holds', if: 'The sentence says that $p$ leads to $q$', only: '"$p$ only if $q$" says that $p$ cannot hold without $q$', unless: '"Unless $q$, not $p$" says that without $q$ there is no $p$' }[form[1]]}, that is $p \\rightarrow q$.`],
      ['List the possible cases', 'The only impossible case is $p$ true and $q$ false. Three cases remain: both true, only $q$ true, and both false.'],
      ['Test the options in these cases', `- "${c[0]}" ($\\neg q \\rightarrow \\neg p$) is true in all three cases.\n- "${conv[0]}" fails when only $q$ is true.\n- "${inv[0]}" also fails when only $q$ is true.\n- "${last[0]}" ${last === O[3] ? 'fails when both are true' : 'describes the impossible case'}.`],
    ],
    sc: 'Reverse and negate both parts: $p \\rightarrow q$ is the same as $\\neg q \\rightarrow \\neg p$.',
    chk: () => allowed.every((x) => c[1](...x)) && [conv, inv, O[3]].every((o) => allowed.some((x) => !o[1](...x))),
  }
}
F({
  s, tp: 'analytical', id: 'ga-statements-1', m: 1, w: 4, tpl: 'ga.statements', tags: ['syllogism', 'deduction', 'conditional-statements'], basis: ['cse-2026-2-ga-5', 'cse-2026-1-ga-5', 'cse-2022-ga-4', 'cse-2021-1-ga-9'],
  gen(r) {
    if (r.bool(0.45)) return conditional(r)
    const g = syllogism(r, 3, 2, r.pick([0, 1, 1, 1, 2]))
    if (!g) return { mcq: null }
    const { N, prem, cons } = g
    const v = cons.map((c) => c.v)
    const name = (a, b) => (a && b ? 'Both conclusion I and conclusion II are correct' : a ? 'Only conclusion I is correct' : b ? 'Only conclusion II is correct' : 'Neither conclusion I nor conclusion II is correct')
    const why = ([a, b]) => (a === v[0] && b === v[1] ? 'Both verdicts agree with the check of the conclusions.' : a !== v[0] ? `Conclusion I ${v[0] ? 'does follow' : 'does not follow'}, so this option is wrong about it.` : `Conclusion II ${v[1] ? 'does follow' : 'does not follow'}, so this option is wrong about it.`)
    const all = [[true, true], [true, false], [false, true], [false, false]]
    return {
      t: `Given below are two statements and two conclusions.\n\n${prem.map((p, i) => `**Statement ${i + 1}:** ${say(N, p)}`).join('\n\n')}\n\n${cons.map((c, i) => `**Conclusion ${ROM[i]}:** ${say(N, c.c)}`).join('\n\n')}\n\n${NOTE} Based only on the statements, which one of the following options is logically correct?`,
      mcq: { c: [name(...v), why(v)], w: all.filter((x) => x[0] !== v[0] || x[1] !== v[1]).map((x) => [name(...x), why(x)]) },
      ap: 'A conclusion follows only if it is true in every arrangement that makes the statements true. To reject a conclusion, find one arrangement in which it fails.',
      con: ['Syllogism', 'Counterexample'],
      st: cons.map((c, i) => [`Test conclusion ${ROM[i]}`, `*${say(N, c.c)}* ${c.why}`]).concat([['Combine the verdicts', `Conclusion I ${v[0] ? 'follows' : 'does not follow'} and conclusion II ${v[1] ? 'follows' : 'does not follow'}.`]]),
      pit: ['"Some" means at least one. It does not mean "some but not all".'],
    }
  },
})
F({
  s, tp: 'analytical', id: 'ga-statements-2', m: 2, w: 4, tpl: 'ga.statements', tags: ['syllogism', 'deduction', 'venn-diagram'], basis: ['cse-2021-1-ga-9', 'cse-2016-2-ga-8', 'cse-2022-ga-4'],
  gen(r) {
    const single = r.bool()
    const g = syllogism(r, 4, single ? 4 : 3, single ? 1 : r.pick([1, 1, 2, 2]))
    if (!g) return { mcq: null }
    const { N, prem, cons } = g
    const head = prem.map((p, i) => `**Statement ${i + 1}:** ${say(N, p)}`).join('\n\n')
    const base = { ap: 'Link the statements through the terms that they share. Prove a conclusion by following one person through the statements, and reject it with one arrangement in which it fails.', con: ['Syllogism', 'Venn diagram', 'Counterexample'], pit: ['"All A are B" does not say that all B are A, and "some" means at least one.'] }
    if (single) {
      const y = cons.find((c) => c.v)
      return {
        ...base,
        t: `Consider the following statements.\n\n${head}\n\n${NOTE} Based only on the statements, which one of the following conclusions can be logically inferred?`,
        mcq: { c: [say(N, y.c), y.why], w: cons.filter((c) => !c.v).map((c) => [say(N, c.c), c.why]) },
        st: [['See how the statements are linked', `Each statement joins two of the four terms: ${prem.map((p, i) => `Statement ${i + 1} joins *${N[p[1]]}* and *${N[p[2]]}*`).join('; ')}. A sound conclusion must be reached step by step through these links.`], ['Prove the correct conclusion', `*${say(N, y.c)}* ${y.why}`], ['Reject the others with counterexamples', cons.filter((c) => !c.v).map((c) => `- *${say(N, c.c)}* ${c.why}`).join('\n')]],
      }
    }
    const names = (v) => { const xs = ROM.filter((_, i) => v[i]); return !xs.length ? 'None of the conclusions' : xs.length === 3 ? 'I, II and III' : xs.length === 2 ? `Only ${xs.join(' and ')}` : `Only ${xs[0]}` }
    const v = cons.map((c) => c.v)
    const why = (x) => { const i = x.findIndex((a, j) => a !== v[j]); return i < 0 ? 'Exactly these conclusions hold in every arrangement.' : `Conclusion ${ROM[i]} ${v[i] ? 'follows but is left out here' : 'does not follow but is included here'}.` }
    const flip = r.shuffle([...range(1, 7).map((b) => [0, 1, 2].map((i) => !!(b >> i & 1)))].filter((x) => x.some((a, i) => a !== v[i])))
    return {
      ...base,
      t: `Consider the following statements and conclusions.\n\n${head}\n\n${cons.map((c, i) => `**Conclusion ${ROM[i]}:** ${say(N, c.c)}`).join('\n\n')}\n\n${NOTE} Based only on the statements, which of the conclusions can be logically inferred?`,
      mcq: { c: [names(v), why(v)], w: flip.map((x) => [names(x), why(x)]) },
      st: [...cons.map((c, i) => [`Test conclusion ${ROM[i]}`, `*${say(N, c.c)}* ${c.why}`]), ['Collect the verdicts', `${names(v)} can be inferred.`]],
    }
  },
})
