/**
 * A second opinion on every practice question's key (content/gate-notes/<subject>/*\/practice.json).
 * Two free models from other families (on Groq, by default GPT-OSS 120B and Qwen) each solve the
 * question on their own, without seeing our key or solution. A question is reported when BOTH
 * disagree with the key (one disagreeing alone is usually the model's slip). A report is a reason
 * to re-check the question by hand and in its check script, never to change a key automatically.
 *
 *   GROQ_API_KEY=… node scripts/gate-notes/second-solve.mjs os                # every OS question
 *   GROQ_API_KEY=… node scripts/gate-notes/second-solve.mjs os nx-os-05-01    # ids starting with this
 *
 * Behind an HTTPS proxy (as in cloud sessions) run with NODE_USE_ENV_PROXY=1, since Node's fetch
 * ignores HTTPS_PROXY otherwise.
 *
 * Results are kept in content/gate-notes/_checks/<subject>/second-solve.json (by question id and a
 * hash of its text), so a re-run asks only about new or changed questions. Free limits are slow
 * (about 8,000 tokens a minute per model): the script waits when told to.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const [subject, prefix = ''] = process.argv.slice(2)
if (!subject) {
  console.error('usage: second-solve.mjs <subject> [id prefix]')
  process.exit(2)
}
const KEY = process.env.GROQ_API_KEY
if (!KEY) {
  console.error('GROQ_API_KEY is not set')
  process.exit(2)
}
const BASE = process.env.SECOND_SOLVE_BASE || 'https://api.groq.com/openai/v1'
const MODELS = (process.env.SECOND_SOLVE_MODELS || 'openai/gpt-oss-120b,qwen/qwen3.8-27b').split(',')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const dir = path.join(root, 'content/gate-notes', subject)
const store = path.join(root, 'content/gate-notes/_checks', subject, 'second-solve.json')
const saved = fs.existsSync(store) ? JSON.parse(fs.readFileSync(store, 'utf8')) : {}

const questions = []
for (const ch of fs.readdirSync(dir).filter((d) => /^\d\d-/.test(d)).sort()) {
  const f = path.join(dir, ch, 'practice.json')
  if (fs.existsSync(f)) for (const q of JSON.parse(fs.readFileSync(f, 'utf8'))) if (q.id.startsWith(prefix)) questions.push(q)
}

function prompt(q) {
  const opts = q.options?.length ? '\n' + q.options.map((o) => `(${o.l}) ${o.t}`).join('\n') : ''
  const how =
    q.type === 'MCQ'
      ? 'Exactly one option is correct. End with a line "ANSWER: <letter>".'
      : q.type === 'MSQ'
        ? 'One or more options are correct. End with a line "ANSWER: <letters, e.g. A,C>".'
        : 'The answer is a number. End with a line "ANSWER: <number>".'
  return `Solve this GATE CSE question carefully, step by step, then give the answer.\n\n${q.text}${opts}\n\n${how}`
}

async function ask(model, text) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const r = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: text }], max_tokens: 2500, temperature: 0 }),
      signal: AbortSignal.timeout(120000),
    }).catch((e) => ({ ok: false, status: 0, e }))
    if (r.status === 429 || r.status >= 500 || r.status === 0) {
      const wait = Number(r.headers?.get?.('retry-after')) || 20 * (attempt + 1)
      await sleep(wait * 1000)
      continue
    }
    if (r.status === 401 || r.status === 403) {
      console.error(`The key was refused (HTTP ${r.status}). Stopping.`)
      fs.writeFileSync(store, JSON.stringify(saved, null, 1))
      process.exit(3)
    }
    if (!r.ok) return { error: `HTTP ${r.status}` }
    const j = await r.json()
    const out = j.choices?.[0]?.message?.content ?? ''
    const m = [...out.matchAll(/ANSWER:\s*([^\n]+)/gi)].pop()
    return { answer: m ? m[1].trim().replace(/[*`.]+$/g, '').replace(/^[*`]+/, '') : null }
  }
  return { error: 'rate limited' }
}

const letters = (s) => [...String(s).toUpperCase().matchAll(/\b([A-D])\b/g)].map((m) => m[1]).sort().join(',')
function agrees(q, got) {
  if (got == null) return null
  const key = q.answer
  if (q.type === 'MCQ' || q.type === 'MSQ') return letters(got) === letters(Array.isArray(key) ? key.join(',') : key)
  const x = Number(String(got).replace(/[^0-9.eE+-]/g, ''))
  if (!Number.isFinite(x)) return null
  let lo
  let hi
  if (typeof key === 'object' && key !== null) [lo, hi] = [Number(key.min ?? key.lo ?? key[0]), Number(key.max ?? key.hi ?? key[1])]
  else if (typeof key === 'string' && /\d\s*(-|to)\s*-?\d/.test(key)) [lo, hi] = key.split(/\s*(?:to|(?<=\d)-)\s*/).map(Number)
  else [lo, hi] = [Number(key), Number(key)]
  const eps = Math.max(1e-6, Math.abs(hi) * 0.005)
  return x >= lo - eps && x <= hi + eps
}

let asked = 0
const flagged = []
for (const q of questions) {
  const hash = crypto.createHash('sha1').update(JSON.stringify([q.text, q.options, q.answer])).digest('hex').slice(0, 12)
  let rec = saved[q.id]
  // A failed call (refused key, limits) is asked again next time, never kept as an answer.
  const failed = rec && MODELS.some((m) => !rec.votes?.[m] || rec.votes[m].error)
  if (!rec || rec.hash !== hash || failed) {
    const text = prompt(q)
    const votes = {}
    for (const m of MODELS) votes[m] = await ask(m, text)
    rec = saved[q.id] = { hash, votes }
    asked++
    if (asked % 10 === 0) fs.writeFileSync(store, JSON.stringify(saved, null, 1))
  }
  const verdicts = MODELS.map((m) => agrees(q, rec.votes[m]?.answer))
  if (verdicts.every((v) => v === false)) flagged.push({ id: q.id, key: q.answer, got: MODELS.map((m) => rec.votes[m]?.answer) })
}
fs.mkdirSync(path.dirname(store), { recursive: true })
fs.writeFileSync(store, JSON.stringify(saved, null, 1))
for (const f of flagged) console.log(`✗ ${f.id}: key ${JSON.stringify(f.key)}, both models said ${f.got.map((g) => JSON.stringify(g)).join(' / ')}`)
const unanswered = questions.filter((q) => MODELS.some((m) => saved[q.id]?.votes?.[m]?.error)).length
console.log(`\n${questions.length} questions, ${asked} asked now, ${flagged.length} where both models disagree with the key${unanswered ? `, ${unanswered} not answered (run again)` : ''}`)
