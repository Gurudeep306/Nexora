/**
 * The lesson format's own checks (docs/languages/PLAN.md §5 and §7), used by
 * verify.mjs for topics with an in/ folder: the word limits, everything
 * written in every language, and every program doing what the page says it does.
 */

import { tenSteps } from './ten-steps.mjs'

const PAGE_WORDS = 150
const GAP_WORDS = 45
const JOB_WORDS = 12
/* The second format (meta.ts: `format: 2`; PLAN.md §5). */
const SAY_WORDS = 25
const IDIOM_WORDS = 20
const ASK_Q_WORDS = 16
const ASK_OPTION_CHARS = 32
/** Words that tell the reader what the mistake is before they have looked. */
const GIVEAWAY = /\b(missing|forgot\w*|never (ends|stops)|forever|too (few|many|early|late|far|short)|off by one|endless|infinite|skipp(ed|ing)|swapped)\b/i

/** Things to look at or do: they break up the words. */
const BEATS = new Set(['viz', 'syntax', 'bridge', 'lab', 'breakit', 'project', 'arrange', 'make', 'review', 'move', 'check', 'compare', 'opening', 'start', 'reason', 'recipe', 'worked', 'tries', 'use', 'recap'])
/** Which part of a pack a block's id names. */
const PART = { syntax: 'syntax', bridge: 'bridge', lab: 'labs', breakit: 'breaks', project: 'projects', arrange: 'arrange', make: 'makes', review: 'reviews', move: 'moves' }
const LANG_NAME = { python: 'Python', js: 'JavaScript' }

/** Words a reader sees: a fenced block is code, a link is its text. */
const words = (md = '') =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*#>_`|-]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length

/** The same for a sentence that each language may say in its own way: the longest one counts. */
const wordsSaid = (s) => (typeof s === 'object' ? Math.max(...Object.values(s).map(words)) : words(s))

/** The words a block puts before its beat and after it. */
function prose(b) {
  switch (b.t) {
    case 'md':
      return [words(b.md), 0]
    case 'callout':
      return [words(b.title) + words(b.md), 0]
    case 'door':
      return [wordsSaid(b.say), 0]
    case 'viz':
      return [0, words(b.caption)]
    case 'lab':
      return [0, words(b.note)]
    case 'breakit':
    case 'move':
    case 'project':
      return [wordsSaid(b.say), 0]
    case 'arrange':
      return [words(b.goal), 0]
    case 'make':
      return [words(b.task), 0]
    default:
      return [0, 0]
  }
}

/** Every block of a page, with the languages it is for; `fold` for the ones inside "Go deeper". */
function* walk(list, langs, fold = false) {
  for (const b of list) {
    yield { b, langs, fold }
    if (b.t === 'only') yield* walk(b.blocks, langs.filter((l) => b.langs.includes(l)), fold)
    if (b.t === 'deeper') yield* walk(b.blocks, langs, true)
  }
}

const tidy = (s, exact) =>
  exact
    ? s.replace(/\n+$/, '')
    : s
        .split('\n')
        .map((l) => l.trimEnd())
        .join('\n')
        .trim()

/** What a project's commands may start: the toolchains the checker has, or a program just built. */
const PROJECT_TOOLS = new Set(['gcc', 'g++', 'javac', 'java', 'python3', 'node', 'go', 'rustc'])
const insideFolder = (name) => /^[\w.-]+(\/[\w.-]+)*$/.test(name) && !name.split('/').some((p) => p === '..' || p === '.')

/** Does `got` say what the page says? `…` is any text in a line; a line of only `…` is any lines. */
export function saysTheSame(said, got) {
  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const line = (l) => (l === '…' ? '(?:.*\\n)*?' : `${l.split('…').map(escape).join('[^\\n]*?')}\\n`)
  const lines = said.replace(/\n+$/, '').split('\n')
  return new RegExp(`^${said.trim() ? lines.map(line).join('') : ''}$`).test(got.trim() ? `${got.replace(/\n+$/, '')}\n` : '')
}

/** The lines of `a` (from 1) that `b` changes, or that sit next to something it adds. */
function changedLines(a, b) {
  const n = a.length
  const m = b.length
  const best = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1])
  const out = new Set()
  let i = 0
  let j = 0
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) (i++, j++)
    else if (j < m && (i >= n || best[i][j + 1] >= best[i + 1][j])) {
      // Added here: it belongs to the line before or the line after.
      if (i > 0) out.add(i)
      if (i < n) out.add(i + 1)
      j++
    } else out.add(++i)
  }
  return new Set([...out].sort((x, y) => x - y))
}

/** A mistake that ends in an error: the word its message holds, the same in every language or one for each. */
export const stopWord = (want, l) => (typeof want.stops === 'string' ? want.stops : want.stops?.[l])
export const stopped = (r, want, l) => r.status !== 0 && !!stopWord(want, l) && r.said.includes(stopWord(want, l))
export function stopFaults(s, langs) {
  const mine = langs.filter((l) => !s.langs || s.langs.includes(l))
  const silent = (s.out ?? []).filter((o) => o && typeof o === 'object').flatMap((o) => mine.filter((l) => !stopWord(o, l)?.trim()))
  return silent.length ? [`no word of the error message for ${[...new Set(silent)].join(', ')}; without one, any crash would get this reply`] : []
}

export function checkStop({ T, topic, opens, second, covered, packs, solutions, slips, format, err, warn, runs, checks, record, runProgram, runProject, strict, ten, icons, faultOf, defaultsOf, FOREVER }) {
  const { isNotHere, animationOf, codeAt, fillInputs, arrangeLine, arrangePieces, arrangeProgram, arrangeWrong, questionIn } = format
  // The rules of the first review came after some stops had joined. A stop that has not started on them gets one
  // warning with the count; one that has, and every stop under --strict (the launch), gets each as an error.
  const asks = topic.pages.flatMap((p) => [...walk(p.blocks, Object.keys(packs))]).map(({ b }) => b.ask)
  const began = strict || [...topic.questions, ...asks].some((q) => q?.miss)
  let owed = 0
  /** Pages that still owe some of the ten steps. */
  const unstepped = new Set()
  const owes = (where, msg) => (began ? err(where, msg) : owed++)
  let labs = 0
  for (const l of covered) if (!packs[l]) err(T, `no in/${l}.ts`)
  const langs = covered.filter((l) => packs[l])
  for (const l of Object.keys(packs)) {
    if (!covered.includes(l)) err(T, `in/${l}.ts, but the topic does not cover ${l}`)
    if (packs[l].lang !== l) err(`${T}/in/${l}`, `says lang: '${packs[l].lang}'`)
  }

  /* ── The pages: words, order, and what each block names ── */
  /** "labs/hello" → the languages that need it. */
  const named = new Map()
  const seen = { make: 0, arrange: 0 }
  const algo = new Map((topic.algorithms ?? []).map((a) => [a.id, a]))
  if (!second) (strict ? err : warn)(T, 'is still in the first lesson format: bring it up to the second, then say format: 2 in meta.ts')
  /** The words with an input's values in them, as the player gives them to the animation. */
  const filled = (words, inputs) => Object.fromEntries(Object.entries(words).map(([k, w]) => [k, fillInputs(w, inputs)]))
  /** Every run of an animation the reader can meet: its own input, and some random ones. */
  const asksOf = (a, l) => {
    const own = packs[l].animations[a.id]
    if (!own) return []
    const inputs = [defaultsOf(a), ...(a.random ? Array.from({ length: 25 }, () => defaultsOf({ inputs: a.inputs.map((f) => ({ ...f, default: a.random()[f.name] ?? f.default })) })) : [])]
    return inputs.map((i) => a.run(i, l, filled(animationOf(own).words, i)).flatMap((f, at) => (f.ask ? [{ ...f.ask, at }] : [])))
  }
  for (const p of topic.pages) {
    const where = `${T}/${p.id}`
    const open_ = [...walk(p.blocks, langs)].filter((x) => !x.fold)
    const stepped = open_.some((x) => ten.isStepBlock(x.b))
    if (!stepped && p.blocks[0]?.t !== 'viz') err(where, 'the first block must be a viz: show it before saying it')
    if (second)
      for (const [m, owed] of tenSteps({ page: p, first: p === topic.pages[0], opens: p === topic.pages[0] ? opens : null, open: open_, langs, ten, words, icons, algorithms: algo, packs, animationOf, fillInputs })) {
        if (!owed || strict) err(where, m)
        else unstepped.add(p.id)
      }
    if (second) {
      const open = [...walk(p.blocks, langs)].filter((x) => !x.fold).map((x) => x.b)
      if (p.minutes !== undefined) err(where, 'gives its own minutes: leave them out, they are worked out from the blocks')
      for (const t of ['lab', 'make']) if (!open.some((b) => b.t === t)) err(where, `no ${t} outside the folds`)
      const at = (t) => open.flatMap((b, i) => (b.t === t ? [i] : []))
      for (const i of at('bridge')) if (at('make').some((m) => m > i)) err(where, `bridge "${open[i].id}" comes before a make: it goes after the last one (node scripts/languages/second-format.mjs ${T} moves it)`)
      for (const i of at('check')) if (at('bridge').some((m) => m > i)) err(where, 'the check comes after the bridge')
      const first = algo.get(p.blocks.find((b) => b.t === 'viz' && !algo.get(b.algo)?.story)?.algo)
      if (first) for (const l of langs) if (asksOf(first, l)[0]?.length === 0) err(where, `the first animation, ${first.id}, asks nothing in ${l}: call t.ask(…) before the step to predict`)
    }
    for (const l of langs) {
      let page = 0
      let gap = 0
      let worst = 0
      for (const { b, langs: mine, fold } of walk(p.blocks, langs)) {
        if (fold || !mine.includes(l)) continue
        const [before, after] = prose(b)
        gap += before
        worst = Math.max(worst, gap)
        if (BEATS.has(b.t)) gap = 0
        gap += after
        worst = Math.max(worst, gap)
        page += before + after
      }
      if (page > PAGE_WORDS) err(where, `${page} words of prose in ${l}; the limit is ${PAGE_WORDS}`)
      if (worst > GAP_WORDS) err(where, `${worst} words in a row in ${l}; the limit is ${GAP_WORDS} between two things to look at or do`)
      if (page > PAGE_WORDS || worst > GAP_WORDS) break
    }
    for (const { b, langs: mine } of walk(p.blocks, langs)) {
      if (b.t === 'compare') warn(where, 'a compare table: use a bridge in the lesson format')
      if (b.t in seen) seen[b.t]++
      if (b.t === 'make') {
        if (b.hints?.length !== 3) err(where, `make "${b.id}" needs three hints`)
        if (!b.tests?.length) err(where, `make "${b.id}" has no tests`)
        if (b.from && !named.has(`makes/${b.from}`)) err(where, `make "${b.id}" goes on from "${b.from}", which is no make before it`)
      }
      if (second && b.t === 'breakit') for (const k of ['title', 'say']) if (GIVEAWAY.test(b[k] ?? '')) err(where, `breakit "${b.id}": its ${k} gives the mistake away ("${b[k].match(GIVEAWAY)[0]}"). Say what it should print instead`)
      if (second && b.t === 'make') {
        // Otherwise a program that only prints the answer passes.
        if (!b.noInput && new Set(b.tests.map((t) => t.output)).size < 2) owes(where, `make "${b.id}": every test has the same answer, so printing it passes. Read input and use tests with different answers (noInput: true only where reading is not taught yet)`)
        const list = b.slips ?? []
        if (list.length < 2) err(where, `make "${b.id}" needs two slips or more; it has ${list.length}`)
        for (const s of list) {
          const name = `make "${b.id}" slip "${s.id}"`
          if (s.out?.length !== b.tests.length) err(where, `${name}: ${s.out?.length ?? 0} outputs for ${b.tests.length} tests`)
          else if (s.out.every((o, i) => typeof o === 'string' && tidy(o, b.exact) === tidy(b.tests[i].output, b.exact))) err(where, `${name} passes every test: it is not a mistake`)
          for (const p of stopFaults(s, mine)) err(where, `${name}: ${p}`)
          if (!s.say?.trim() || words(s.say) > SAY_WORDS) err(where, `${name}: its reply has ${words(s.say)} words; from 1 to ${SAY_WORDS}`)
          for (const o of list) if (o !== s && o.id === s.id) err(where, `${name} is there twice`)
          const twin = list.find((o) => o !== s && JSON.stringify(o.out) === JSON.stringify(s.out) && mine.some((l) => (!o.langs || o.langs.includes(l)) && (!s.langs || s.langs.includes(l))))
          if (twin) err(where, `${name} prints the same as slip "${twin.id}": the student would get the wrong reply`)
        }
      }
      const part = PART[b.t]
      if (!part) continue
      if (!b.id) {
        err(where, `a ${b.t} block with no id: its code belongs in in/<language>.ts`)
        continue
      }
      const key = `${part}/${b.id}`
      if (named.has(key)) err(where, `${b.t} "${b.id}" is used twice`)
      named.set(key, { b, where, langs: mine })
      for (const l of mine) if (packs[l][part]?.[b.id] === undefined) err(where, `${b.t} "${b.id}" is not in in/${l}.ts`)
    }
  }
  if (unstepped.size) warn(T, `${unstepped.size} of ${topic.pages.length} pages still owe some of the ten steps (docs/languages/PLAN.md §5)`)
  for (const k of ['make', 'arrange']) if (!seen[k]) err(T, `no ${k} in the whole stop`)
  if (second && seen.arrange < 2) err(T, `${seen.arrange} arrange in the whole stop; the second format needs two`)
  for (const l of langs) {
    for (const part of Object.values(PART))
      for (const id of Object.keys(packs[l][part] ?? {})) if (!named.has(`${part}/${id}`)) err(`${T}/in/${l}`, `${part} "${id}" is on no page`)
  }

  /* ── The animations, in every language ── */
  const onPage = new Set(topic.pages.flatMap((p) => [...walk(p.blocks, langs)]).filter(({ b }) => b.t === 'viz').map(({ b }) => b.algo))
  for (const a of topic.algorithms ?? []) {
    if (!onPage.has(a.id)) err(T, `animation ${a.id} is on no page`)
    // A story is about the everyday problem: the same picture and plain steps in every language.
    if (a.story) {
      const inputs = [defaultsOf(a), ...(a.random ? Array.from({ length: 25 }, () => defaultsOf({ inputs: a.inputs.map((f) => ({ ...f, default: a.random()[f.name] ?? f.default })) })) : [])]
      try {
        for (const i of inputs) {
          const frames = a.run(i)
          const asked = frames.filter((f) => f.ask).length
          if (asked > 1) err(T, `story ${a.id} asks ${asked} times in one run; once is enough`)
          for (const f of frames) {
            if (!f.note) err(T, `story ${a.id}: a frame with no note (step ${f.step})`)
            if (!new RegExp(`@${f.step}$`, 'm').test(a.code.pseudo)) err(T, `story ${a.id}: no line for step ${f.step}`)
          }
        }
      } catch (e) {
        err(T, `story ${a.id} throws: ${e.message}`)
      }
      for (const l of langs) if (packs[l].animations[a.id]) err(`${T}/in/${l}`, `${a.id} is a story: it has no code in a language`)
      continue
    }
    for (const l of langs) {
      const where = `${T}/in/${l} ${a.id}`
      const own = packs[l].animations[a.id]
      if (!own) {
        err(where, 'no code for this animation')
        continue
      }
      const { code, words: w } = animationOf(own)
      const tagsOf = (text) => new Set([...text.matchAll(/@([\w,.!-]+)\s*$/gm)].flatMap((m) => m[1].split(',')))
      for (const text of [code, ...Object.values(w)]) for (const [all, k] of text.matchAll(/\{=(\w+)\}/g)) if (!a.inputs.some((f) => f.name === k)) err(where, `${all}: there is no input "${k}"`)
      if (second)
        for (const f of a.inputs) {
          const v = f.type === 'array' ? f.default.trim().split(/[\s,]+/).join(', ') : f.default
          const typed = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          // A number counts only where the input's own name gets it: a 0 elsewhere may be a real 0.
          const fixed = f.type === 'number' ? new RegExp(`\\b${f.name}\\b[^\\n=]*(?<![<>!=])=\\s*${typed}\\b`) : new RegExp(typed)
          // Text that is filled in somewhere may also stand as a name of its own (look up `total`, in code that has a total).
          if (fixed.test(code) && !(f.type === 'string' && code.includes(`{=${f.name}}`))) owes(where, `the code says ${v}, whatever the reader types: write {=${f.name}}`)
        }
      try {
        const frames = a.run(defaultsOf(a), l, filled(w, defaultsOf(a)))
        if (!frames.length) err(where, 'records no frames')
        for (const f of frames) if (!f.note) err(where, `a frame with no note (step ${f.step})`)
        // The line is looked for in the version of the code that is on screen at that step.
        const steps = frames.map((f) => f.step)
        const lost = steps.filter((s, i) => !tagsOf(codeAt(code, steps.slice(0, i + 1))).has(s))
        for (const s of new Set(lost)) err(where, `no line is tagged @${s}`)
      } catch (e) {
        err(where, `throws: ${e.message}`)
      }
    }
  }
  if (second && !(topic.algorithms ?? []).some((a) => a.story)) (strict ? err : warn)(T, 'has no story: animate the real problem once in the stop (dsa/story.ts)')
  for (const a of (topic.algorithms ?? []).filter((x) => !x.story)) {
    for (const l of langs) {
      const where = `${T}/in/${l} ${a.id}`
      let runs
      try {
        runs = asksOf(a, l)
      } catch (e) {
        err(where, `throws on a random input: ${e.message}`)
        continue
      }
      const bad = new Set()
      for (const asks of runs) {
        if (asks.length > 1) bad.add(`asks ${asks.length} times in one run; once is enough`)
        for (const q of asks) {
          if (q.at === 0) bad.add('asks before the first step, when there is nothing to look at yet')
          if (q.options.length < 2) bad.add(`"${q.q}" has no wrong option for some input`)
          if (words(q.q) > ASK_Q_WORDS) bad.add(`"${q.q}": ${words(q.q)} words; a question has at most ${ASK_Q_WORDS}`)
          for (const o of q.options) if (o.length > ASK_OPTION_CHARS) bad.add(`option "${o}" is longer than ${ASK_OPTION_CHARS} characters`)
          // In JavaScript the word itself can be the answer; the other languages run the same code and still catch a slip.
          for (const o of [q.q, ...q.options]) if (/undefined|NaN/.test(o) && !(l === 'js' && o === 'undefined')) bad.add(`"${o}" says undefined or NaN`)
        }
      }
      for (const b of bad) err(where, b)
    }
  }
  for (const l of langs) for (const id of Object.keys(packs[l].animations)) if (!(topic.algorithms ?? []).some((a) => a.id === id)) err(`${T}/in/${l}`, `code for animation "${id}", which does not exist`)

  /* ── The questions, as each language asks them ── */
  /** A wrong choice is answered with why that choice is wrong. */
  const missing = (where, name, q) => {
    if (q.miss?.length !== q.options.length) owes(where, `${name}: \`miss\` needs one line per option ('' for the right one); it has ${q.miss?.length ?? 0} for ${q.options.length}`)
    else q.miss.forEach((m, i) => i !== q.answer && !m?.trim() && err(where, `${name}: \`miss\` does not say why "${q.options[i]}" is wrong`))
  }
  if (second) for (const q of topic.questions) if (q.kind === 'mcq') missing(T, `question ${q.id}`, q)
  for (const l of langs) {
    for (const id of Object.keys(packs[l].questions ?? {})) {
      const q = topic.questions.find((x) => x.id === id)
      if (!q) {
        err(`${T}/in/${l}`, `question "${id}" does not exist`)
        continue
      }
      const own = questionIn(q, packs[l], l)
      if (second && own.kind === 'mcq') missing(`${T}/in/${l}`, `question ${id}`, own)
      if (own.kind === 'mcq' && !(own.answer >= 0 && own.answer < own.options.length)) err(`${T}/in/${l}`, `question ${id}: answer out of range`)
    }
  }

  /* ── The programs ── */
  const later = (l, where, work) => {
    if (runs(l)) checks.push(work().then((bad) => bad && err(where, `${l} ${bad}`)))
  }
  for (const [key, { b, where: page, langs: mine }] of named) {
    const [part, id] = key.split('/')
    for (const l of mine) {
      const it = packs[l][part]?.[id]
      if (it === undefined) continue
      const where = `${page} ${b.t} "${id}"`
      if (isNotHere(it)) {
        if (!it.instead?.trim()) err(where, `${l} says it is not here, but not what to do instead`)
        continue
      }

      if (part === 'moves') {
        const ids = b.pieces.map((p) => p.id)
        for (const p of ids) if (!it.pieces[p]) err(where, `${l} has no piece "${p}"`)
        for (const p of Object.keys(it.pieces)) if (!ids.includes(p)) err(where, `${l} has a piece "${p}" the page does not show`)
        if (ids.some((p) => !it.pieces[p])) continue
        const lines = ids.map((p) => it.pieces[p].says).filter((s) => s !== undefined)
        if (`${lines.join('\n')}\n` !== it.out) err(where, `${l} the lines its pieces say are not what \`out\` says`)
        for (const p of b.pieces) {
          const can = mine.some((o) => packs[o].moves?.[id]?.pieces?.[p.id] && format.moveLabel(it.pieces[p.id], packs[o].moves[id].pieces[p.id]) === 'trap')
          if (can && !p.ask) err(where, `piece "${p.id}" is a trap from ${l} to another language: ask about it`)
        }
        const program = `${ids.map((p) => it.pieces[p].code.replace(/\n+$/, '')).join('\n')}\n`
        later(l, where, async () => {
          const r = await runProgram(l, program, '')
          if (record) console.log(`--- ${where} [${l}]\n${r.stdout}${r.refused ?? ''}`)
          return faultOf(r, it.out, { tidy: second })
        })
      }

      if (part === 'reviews') {
        const make = named.get(`makes/${b.make}`)?.b
        const done = solutions[l]?.[b.make]
        if (!make || !done) {
          err(where, `make "${b.make}" is not a make of this stop with a solution in ${l}`)
          continue
        }
        for (const id of Object.keys(it)) if (!b.points.some((p) => p.id === id)) err(where, `${l} has a point "${id}" the page does not ask`)
        for (const { id } of b.points) {
          const point = it[id]
          if (!point) {
            err(where, `${l} has nothing for "${id}"`)
            continue
          }
          const [before, after] = [point.before.trimEnd(), point.after.trimEnd()]
          if (done.split(after).length !== 2) {
            err(where, `${l} "${id}": \`after\` must stand once, word for word, in the solution of "${b.make}"`)
            continue
          }
          make.tests.forEach((t, n) =>
            later(l, `${where} "${id}" before`, async () => {
              const r = await runProgram(l, done.replace(after, () => before), t.input)
              const bad = r.refused || r.ended || r.status !== 0 || tidy(r.stdout, make.exact) !== tidy(t.output, make.exact)
              return bad ? `test ${n + 1}: the way before must work too: ${faultOf(r, t.output, { tidy: false }) ?? 'wrong spaces'}` : null
            }),
          )
        }
      }

      if (part === 'syntax') {
        const jobs = it.filter((x) => typeof x !== 'string')
        if (!jobs.length) err(where, `${l} has no part to tap`)
        for (const [text, job] of jobs) if (words(job) > JOB_WORDS) err(where, `${l} "${text.trim()}": ${words(job)} words; a job has at most ${JOB_WORDS}`)
      }

      if (part === 'bridge') {
        const rows = b.rows.map((r) => r.id)
        for (const r of rows) if (!it.rows[r]) err(where, `${l} has no row "${r}"`)
        for (const r of Object.keys(it.rows)) if (!rows.includes(r)) err(where, `${l} has a row "${r}" the page does not show`)
      }

      if (part === 'labs') {
        labs++
        const ask = { ...b.ask, ...it.ask }
        if (second && b.ask) missing(where, `${l} prediction`, ask)
        if (b.ask && !(ask.answer >= 0 && ask.answer < ask.options.length)) err(where, `${l} prediction: answer out of range`)
        later(l, where, async () => {
          const r = await runProgram(l, it.code, b.stdin)
          if (record) console.log(`--- ${where} [${l}]\n${r.stdout}`)
          return faultOf(r, it.out, { tidy: second })
        })
      }

      if (part === 'breaks') {
        if (second || it.line !== undefined) {
          const lines = [it.line].flat().filter((n) => n !== undefined)
          const code = it.code.trimEnd().split('\n')
          if (!lines.length) err(where, `${l} does not say which \`line\` is wrong`)
          for (const n of lines) if (!code[n - 1]?.trim()) err(where, `${l} line ${n} is empty or not there`)
          const near = changedLines(code, it.fix.trimEnd().split('\n'))
          if (lines.length && !lines.some((n) => near.has(n))) err(where, `${l} says line ${lines.join(' or ')} is wrong, but the fix changes ${[...near].join(', ')}`)
        }
        const refusable = it.kind === 'compile' || it.kind === 'runtime'
        if (refusable && !it.match) err(where, `${l} needs \`match\`: words the real message must have`)
        if (refusable && it.match && !it.shows.includes(it.match)) err(where, `${l} \`shows\` does not have "${it.match}" in it`)
        later(l, where, async () => {
          const r = await runProgram(l, it.code, b.stdin, it.kind === 'forever' ? FOREVER : undefined)
          if (record) console.log(`--- ${where} [${l}] ${it.kind}\n${r.stdout}${r.said}`)
          const got = `\n      printed ${JSON.stringify(r.stdout.slice(0, 300))}\n      said    ${JSON.stringify(r.said.slice(0, 600))}`
          if (it.kind === 'compile') {
            // Python and Node read the whole file before running any of it.
            const refused = r.refused || (l in LANG_NAME && r.status !== 0 && !r.stdout)
            if (!refused) return `should be refused, but it runs${got}`
          } else {
            if (r.refused) return `should run, but it does not compile:\n${r.refused}`
            if (it.kind === 'forever') return !r.ended ? `should never stop, but it ends${got}` : !r.stdout.startsWith(it.shows) ? `never stops, but prints something else${got}` : null
            if (r.ended) return `never stops; it should be ${it.kind}`
            if (it.kind === 'runtime') {
              if (r.status === 0) return `should stop with an error, but it ends well${got}`
              if (!it.shows.startsWith(r.stdout)) return `prints before it stops, and \`shows\` does not start with that${got}`
            } else {
              if (r.stdout === it.out) return 'prints the right thing: there is no mistake to see'
              return faultOf(r, it.shows, { clean: false })
            }
          }
          return r.said.includes(it.match) ? null : `the real message does not say "${it.match}"${got}`
        })
        later(l, `${where} fix`, async () => faultOf(await runProgram(l, it.fix, b.stdin), it.out, { tidy: second }))
      }

      if (part === 'projects') {
        const names = it.files.map((f) => f.name)
        if (new Set(names).size !== names.length) err(where, `${l} has two files with one name`)
        for (const n of names) if (!insideFolder(n)) err(where, `${l} "${n}" is not a name inside the project's folder`)
        if (!it.run.length) err(where, `${l} has no command to run`)
        for (const { cmd } of it.run) {
          const [tool] = cmd.split(' ')
          if (!PROJECT_TOOLS.has(tool) && !/^\.\/[\w-]+$/.test(tool)) err(where, `${l} "${cmd}": a project runs ${[...PROJECT_TOOLS].join(', ')} or its own program`)
          if (/["'`$&|;<>*\\]/.test(cmd)) err(where, `${l} "${cmd}": plain words only, no shell`)
        }
        if (names.every(insideFolder))
          later(l, where, async () => {
            const said = await runProject(it)
            for (const [i, r] of said.entries()) {
              const { cmd, out, fails } = it.run[i]
              if (record) console.log(`--- ${where} [${l}] $ ${cmd}\n${r.said}`)
              if (r.ended) return `"${cmd}" never stops`
              if ((r.status !== 0) !== !!fails) return `"${cmd}" ${fails ? 'should fail, but it ends well' : `exited with ${r.status}`}:\n${r.said}`
              if (!saysTheSame(out, r.said)) return `"${cmd}" says something else\n      expected ${JSON.stringify(out)}\n      got      ${JSON.stringify(r.said.slice(0, 3000))}`
            }
            return null
          })
      }

      if (part === 'arrange') {
        later(l, where, async () => {
          const bad = faultOf(await runProgram(l, arrangeProgram(it) + '\n', b.stdin), it.out)
          return bad && `in the right order ${bad}`
        })
        const right = it.lines.map((x) => arrangeLine(x))
        const wrong = (what, lines) =>
          later(l, where, async () => {
            const r = await runProgram(l, arrangeProgram(it, lines) + '\n', b.stdin, FOREVER)
            return !r.refused && !r.ended && r.status === 0 && r.stdout === it.out ? `${what} also gives the right output` : null
          })
        it.lines.forEach((line, i) => {
          const blanks = arrangePieces(line).filter((x) => typeof x !== 'string')
          blanks.forEach((blank, k) => {
            if (blank.options.length < 2) err(where, `${l} line ${i + 1}: a blank needs a wrong choice`)
            for (const o of blank.options.slice(1)) wrong(`"${o}" in line ${i + 1}`, right.with(i, arrangeLine(line, (n, all) => (n === k ? o : all[0]))))
          })
          const order = it.lines.map((_, n) => (n === i ? i + 1 : n === i + 1 ? i : n))
          if (i + 1 < it.lines.length && arrangeWrong(it, order).length) wrong(`swapping lines ${i + 1} and ${i + 2} (put them in \`free\` if both orders are right)`, order.map((n) => right[n]))
        })
      }

      if (part === 'makes') {
        const solution = solutions[l]?.[id]
        if (!solution) {
          err(where, `no solution in solutions/${l}.ts`)
          continue
        }
        if (second) {
          if (!it.idiom?.trim() || words(it.idiom) > IDIOM_WORDS) err(where, `${l} \`idiom\`: from 1 to ${IDIOM_WORDS} words on how this language's programmers write it`)
          const mine = slips[l]?.[id] ?? {}
          for (const s of b.slips ?? []) {
            if (s.langs && !s.langs.includes(l)) continue
            if (!mine[s.id]) {
              err(where, `no program for slip "${s.id}" in slips/${l}.ts`)
              continue
            }
            b.tests.forEach((t, n) => {
              const want = s.out[n]
              if (want === undefined) return
              later(l, `${where} slip "${s.id}"`, async () => {
                const r = await runProgram(l, mine[s.id], t.input, want === null ? FOREVER : undefined)
                if (r.refused) return `does not compile:\n${r.refused}`
                if (want === null) return r.ended ? null : `test ${n + 1}: should never stop, but it ends`
                if (r.ended) return `test ${n + 1}: never stops (say null for that test)`
                if (typeof want === 'object') return stopped(r, want, l) ? null : `test ${n + 1}: should stop with ${JSON.stringify(stopWord(want, l))}, but it ${r.status ? `says:\n${r.said}` : `prints ${JSON.stringify(r.stdout.slice(0, 300))}`}`
                if (r.status !== 0) return `test ${n + 1}: exited with ${r.status}:\n${r.said}`
                return tidy(r.stdout, b.exact) === tidy(want, b.exact) ? null : `test ${n + 1}: prints ${JSON.stringify(r.stdout.slice(0, 300))}, not ${JSON.stringify(want)}`
              })
            })
          }
          for (const s of Object.keys(mine)) if (!b.slips?.some((x) => x.id === s && (!x.langs || x.langs.includes(l)))) err(where, `slips/${l}.ts has "${s}", which the page does not name`)
        }
        const passes = (r, t) => !r.refused && !r.ended && r.status === 0 && tidy(r.stdout, b.exact) === tidy(t.output, b.exact)
        b.tests.forEach((t, n) =>
          later(l, where, async () => {
            const r = await runProgram(l, solution, t.input)
            return passes(r, t) && !(second && r.layout) ? null : `solution, test ${n + 1}: ${faultOf(r, t.output, { tidy: second }) ?? 'wrong spaces'}`
          }),
        )
        later(l, where, async () => {
          const rs = await Promise.all(b.tests.map((t) => runProgram(l, it.starter, t.input, FOREVER)))
          if (rs[0].refused) return `starter does not compile:\n${rs[0].refused}`
          return rs.every((r, n) => passes(r, b.tests[n])) ? 'starter already passes every test' : null
        })
      }
    }
  }
  if (owed) warn(T, `${owed} things from the first review still to do (--strict lists them): why each wrong option is wrong, code that follows the input, tests with different answers`)
  return labs
}
