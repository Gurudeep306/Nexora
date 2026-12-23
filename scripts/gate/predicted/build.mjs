/* Assembles the predicted full-length mocks from the question families.
     node --no-warnings scripts/gate/predicted/build.mjs [papers=100] [--c]
   Writes src/gate/mocks/pred-2027-mNN.json and the figures. The same code gives
   the same papers, so a corrected family is fixed by building again. --c also
   compiles and runs every C program.

   Each mock follows one real GATE CS paper since 2021 (marks per subject and
   mix of question types), filled with families in proportion to how likely
   their pattern is in 2027. */
import fs from 'node:fs'
import path from 'node:path'
import { FAMILIES, build, hash, rng } from './lib.mjs'
import { verifyC } from './verify-c.mjs'

const here = import.meta.dirname
const root = path.resolve(here, '../../..')
const N = Number(process.argv.slice(2).find((x) => /^\d+$/.test(x)) ?? 100)
const MOCKS = path.join(root, 'src/gate/mocks')
const FIGS = path.join(root, 'public/gate-fig')
for (const f of fs.readdirSync(path.join(here, 'families')).sort()) if (!/data/.test(f)) await import(`./families/${f}`)

const bank = JSON.parse(fs.readFileSync(path.join(root, 'src/gate/questions.json'), 'utf8'))
const PRED = JSON.parse(fs.readFileSync(path.join(here, 'patterns.json'), 'utf8'))
const real = bank.papers.filter((p) => p.exam === 'CSE' && p.year >= 2021).map((p) => p.id).sort()
const byId = new Map(bank.questions.map((q) => [q.id, q]))
const TOPICS = bank.subjects.CSE

/** Subject and marks slots of a real paper, with how many of each type it had. */
function shape(pid) {
  const slots = []
  const types = {}
  for (const q of bank.questions) {
    if (q.paper !== pid || q.section === 'ga') continue
    const sub = q.subject === 'legacy' ? 'algo' : q.subject
    slots.push([sub, q.marks])
    types[`${q.type}${q.marks}`] = (types[`${q.type}${q.marks}`] ?? 0) + 1
  }
  return { slots, types }
}

/* ── Why a question is here: only facts that can be looked up ── */
const paperName = (id) => { const [, e, y, st] = /^([a-z]+)-(\d{4})(?:-(\d))?-/.exec(id); return `${e === 'cse' ? '' : `${e.toUpperCase()} `}${y}${st ? ` Set ${st}` : ''}` }
function basisOf(f) {
  const pyqs = f.basis.filter((x) => byId.has(x))
  if (f.basis.length !== pyqs.length) throw new Error(`${f.id}: unknown past question`)
  const t = PRED[f.tpl]
  // A form GATE has not asked itself: say so.
  if (f.near) return { tpl: f.tpl, pyqs, why: 'This topic is in the 2027 syllabus, but GATE has not asked this form in recent papers. It is here to complete the topic.' }
  const list = [...new Set(pyqs.map(paperName))].sort().reverse()
  if (!t || f.s === 'ga') return { tpl: f.tpl, pyqs, why: `Aptitude questions of this kind were asked in GATE CS ${list.join(', ')}.` }
  const why = t.n ? `GATE asked this pattern in ${t.n} of the 10 CS papers from 2021 to 2026.` : `GATE asked this pattern before 2021, last in ${t.last}, and it is still in the 2027 syllabus.`
  return { tpl: f.tpl, pyqs, why }
}
const levelOf = (f) => (f.lv === 3 ? (f.m === 2 ? 5 : 4) : f.m === 2 ? (f.pool ? 3 : 4) - (f.s === 'ga' ? 1 : 0) : f.s === 'ga' ? 1 : f.pool ? 2 : 2)

const used = new Map(FAMILIES.map((f) => [f.id, 0]))
const texts = new Set()
// The best-guess papers (best.mjs) are in place already: none of their questions is repeated.
const keyOf = (q, alt) => JSON.stringify([q.text, q.options.map((o) => o.t).sort(), alt ?? ''])
for (const d of fs.readdirSync(MOCKS)) if (/^pred-2027-\d\.json$/.test(d)) for (const q of JSON.parse(fs.readFileSync(path.join(MOCKS, d), 'utf8')).questions) texts.add(keyOf(q, q.figures[0]?.alt))
const items = new Map() // written items already used, per family
const pools = new Map() // statements of earlier questions, per pool
const skipped = []
const letters = {}
const share = (f) => f.w ** 0.65

/** Next good question of a family: new text, and for pools at most two statements in common with an earlier one. */
function draw(f, r, as) {
  let best = null
  for (let i = 0; i < 40; i++) {
    let item
    if (f.items) {
      const seen = items.get(f.id) ?? new Set()
      if (seen.size >= f.items) return null
      do item = r.int(0, f.items - 1); while (seen.has(item))
    }
    const seed = hash(`${f.id}|${used.get(f.id)}|${i}|${r.int(0, 1e9)}`)
    let q
    try { q = build(f, seed, item, as) } catch (e) { if (as && i > 5) return null; if (e.message !== 'no single-choice form') skipped.push(`${f.id}: ${e.message}`); continue }
    const key = keyOf(q, q.fig?.alt)
    if (texts.has(key)) continue
    let over = 0
    if (q.options.length && (f.pool || q.type === 'MSQ')) {
      const me = q.options.map((o) => o.t)
      for (const old of pools.get(f.id) ?? []) over = Math.max(over, me.filter((x) => old.includes(x)).length)
    }
    // Keep the correct letters of single-answer questions even.
    const lean = q.type === 'MCQ' ? (letters[q.answer] ?? 0) - Math.min(...['A', 'B', 'C', 'D'].map((l) => letters[l] ?? 0)) : 0
    const cost = (over > 2 ? 10 * over : over) + Math.max(0, lean - 12) * 0.5
    if (!best || cost < best.cost) best = { q, key, item, cost }
    if (best.cost <= 2) break
  }
  if (!best) return null
  return best
}
function take(f, b) {
  used.set(f.id, used.get(f.id) + 1)
  texts.add(b.key)
  if (b.item !== undefined) items.set(f.id, (items.get(f.id) ?? new Set()).add(b.item))
  if (b.q.options.length) pools.set(f.id, [...(pools.get(f.id) ?? []), b.q.options.map((o) => o.t)])
  if (b.q.type === 'MCQ') letters[b.q.answer] = (letters[b.q.answer] ?? 0) + 1
}

const typeOf = new Map()
/** Types a family gives, from a few draws. */
for (const f of FAMILIES) { const S = {}; for (let i = 0; i < 6; i++) try { const t = build(f, hash(`type/${f.id}/${i}`), f.items ? i % f.items : undefined).type; S[t] = (S[t] ?? 0) + 1 } catch { /* counted when drawn */ } typeOf.set(f.id, S) }

function choose(r, cands, tplUsed, topicUsed, want) {
  const score = (f) => {
    const T = typeOf.get(f.id)
    const n = Object.values(T).reduce((a, b) => a + b, 0) || 1
    let need = 0
    if (want) for (const [t, c] of Object.entries(T)) need += (c / n) * Math.max(-1, Math.min(1.5, want(t)))
    return (used.get(f.id) + 0.5 + r.next()) / share(f) + (tplUsed.has(f.tpl) ? 6 : 0) + 1.2 * (topicUsed.get(`${f.s}/${f.tp}`) ?? 0) - 1.6 * need
  }
  return cands.map((f) => [score(f), f]).sort((a, b) => a[0] - b[0]).map((x) => x[1])
}

const runs = []
const stats = { types: {}, subjects: {} }
for (const d of fs.readdirSync(MOCKS)) if (/^pred-2027-m\d+\.json$/.test(d)) fs.rmSync(path.join(MOCKS, d))
for (const d of fs.readdirSync(FIGS)) if (/^pred-2027-m\d+$/.test(d)) fs.rmSync(path.join(FIGS, d), { recursive: true })
for (let p = 1; p <= N; p++) {
  const id = `pred-2027-m${String(p).padStart(N > 99 ? 3 : 2, '0')}`
  const r = rng(hash(`paper/${p}`))
  const base = real[(p - 1) % real.length]
  const { slots, types } = shape(base)
  const got = {}
  const inPaper = new Set()
  const tplUsed = new Set()
  const topicUsed = new Map()
  const picked = []
  const add = (sub, m, filter, want) => {
    const put = (f, b) => {
      take(f, b)
      inPaper.add(f.id)
      tplUsed.add(f.tpl)
      topicUsed.set(`${f.s}/${f.tp}`, (topicUsed.get(`${f.s}/${f.tp}`) ?? 0) + 1)
      got[`${b.q.type}${m}`] = (got[`${b.q.type}${m}`] ?? 0) + 1
      picked.push({ f, q: b.q, m, sec: sub === 'ga' ? 'ga' : 'cs' })
    }
    let spare = null
    const c = FAMILIES.filter((f) => f.s === sub && f.m === m && !inPaper.has(f.id) && filter(f))
    let tries = 0
    for (const f of choose(r, c, tplUsed, topicUsed, want)) {
      // A written or numeric question becomes single-choice when the paper needs one.
      const T = typeOf.get(f.id)
      const b = (want && !T.MCQ && want('MCQ') > 0 && draw(f, r, 'MCQ')) || draw(f, r)
      if (!b) continue
      if (want && b.q.type !== 'MCQ' && want(b.q.type) <= 0 && tries++ < 8) { spare ??= [f, b]; continue }
      return put(f, b)
    }
    if (spare) return put(...spare)
    throw new Error(`${id}: nothing left for ${sub} ${m}`)
  }
  const verbal = (f) => f.tp === 'verbal'
  const other = (f) => f.tp !== 'verbal'
  for (const [m, k] of [[1, 2], [2, 1]]) { for (let i = 0; i < k; i++) add('ga', m, verbal); for (let i = k; i < 5; i++) add('ga', m, other) }
  for (const [sub, m] of r.shuffle(slots)) add(sub, m, () => true, (t) => ((types[`${t}${m}`] ?? 0) - (got[`${t}${m}`] ?? 0)) / 4)

  const P = { paper: { id, exam: 'CSE', year: 2027, title: `Predicted mock ${p}`, minutes: 180, kind: 'mock', number: p, shape: base }, questions: [], solutions: {} }
  for (const sec of ['ga', 'cs']) {
    let n = 0
    for (const m of [1, 2]) for (const x of r.shuffle(picked.filter((y) => y.sec === sec && y.m === m))) {
      n++
      const { f, q } = x
      const qid = `${id}-${sec}-${n}`
      if (!TOPICS[q.subject]?.topics[q.topic]) throw new Error(`${f.id}: unknown topic ${q.subject}/${q.topic}`)
      const figures = []
      if (q.fig) {
        const svg = `${id}/${sec}-${n}.svg`
        fs.mkdirSync(path.join(FIGS, id), { recursive: true })
        fs.writeFileSync(path.join(FIGS, svg), q.fig.svg)
        figures.push({ f: svg, svg, alt: q.fig.alt })
      }
      P.questions.push({ id: qid, paper: id, exam: 'CSE', year: 2027, set: null, section: sec, number: String(n), marks: m, type: q.type, text: q.text, options: q.options, figures, group: null, subject: q.subject, topic: q.topic, tags: q.tags, answer: q.answer, level: levelOf(f), basis: basisOf(f), family: f.id })
      P.solutions[qid] = q.sol
      if (q.run) runs.push({ id: qid, ...q.run })
      stats.types[`${q.type}${m}`] = (stats.types[`${q.type}${m}`] ?? 0) + 1
      stats.subjects[q.subject] = (stats.subjects[q.subject] ?? 0) + m
    }
  }
  if (P.questions.length !== 65 || P.questions.reduce((a, q) => a + q.marks, 0) !== 100) throw new Error(`${id}: not 65 questions and 100 marks`)
  fs.writeFileSync(path.join(MOCKS, `${id}.json`), JSON.stringify(P) + '\n')
}
const by = {}
for (const [f, n] of used) (by[n] ??= []).push(f)
console.log(`${N} papers, ${N * 65} questions; key letters`, letters)
console.log('types per paper', Object.fromEntries(Object.entries(stats.types).map(([k, v]) => [k, v / N])))
console.log('marks per paper', Object.fromEntries(Object.entries(stats.subjects).map(([k, v]) => [k, v / N])))
console.log('most used', [...used].sort((a, b) => b[1] - a[1]).slice(0, 14).map((x) => x.join(' ')).join(', '), '; never used:', by[0]?.join(' ') ?? 'none')
console.log('draws rejected by a check:', skipped.length, [...new Set(skipped)].slice(0, 10).join(' | '))
if (process.argv.includes('--c')) { const bad = verifyC(runs); console.log(`${runs.length} C programs, ${bad.length} wrong`, bad.join('\n')); if (bad.length) process.exit(1) }
