/**
 * The lesson format's own checks (docs/languages/PLAN.md §5 and §7), used by
 * verify.mjs for topics with an in/ folder: the word limits, everything
 * written in every language, and every program doing what the page says it does.
 */

const PAGE_WORDS = 150
const GAP_WORDS = 45
const JOB_WORDS = 12

/** Things to look at or do: they break up the words. */
const BEATS = new Set(['viz', 'syntax', 'bridge', 'lab', 'breakit', 'project', 'arrange', 'make', 'check', 'compare'])
/** Which part of a pack a block's id names. */
const PART = { syntax: 'syntax', bridge: 'bridge', lab: 'labs', breakit: 'breaks', project: 'projects', arrange: 'arrange', make: 'makes' }
const LANG_NAME = { python: 'Python', js: 'JavaScript' }

/** Words a reader sees: a fenced block is code, a link is its text. */
const words = (md = '') =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*#>_`|-]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length

/** The words a block puts before its beat and after it. */
function prose(b) {
  switch (b.t) {
    case 'md':
      return [words(b.md), 0]
    case 'callout':
      return [words(b.title) + words(b.md), 0]
    case 'door':
      return [words(b.say), 0]
    case 'viz':
      return [0, words(b.caption)]
    case 'lab':
      return [0, words(b.note)]
    case 'breakit':
    case 'project':
      return [words(b.say), 0]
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

export function checkStop({ T, topic, covered, packs, solutions, format, err, warn, runs, checks, record, runProgram, runProject, faultOf, defaultsOf, FOREVER }) {
  const { isNotHere, animationOf, arrangeLine, arrangePieces, arrangeProgram, arrangeWrong, questionIn } = format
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
  for (const p of topic.pages) {
    const where = `${T}/${p.id}`
    if (p.blocks[0]?.t !== 'viz') err(where, 'the first block must be a viz: show it before saying it')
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
  for (const k of ['make', 'arrange']) if (!seen[k]) err(T, `no ${k} in the whole stop`)
  for (const l of langs) {
    for (const part of Object.values(PART))
      for (const id of Object.keys(packs[l][part] ?? {})) if (!named.has(`${part}/${id}`)) err(`${T}/in/${l}`, `${part} "${id}" is on no page`)
  }

  /* ── The animations, in every language ── */
  const onPage = new Set(topic.pages.flatMap((p) => [...walk(p.blocks, langs)]).filter(({ b }) => b.t === 'viz').map(({ b }) => b.algo))
  for (const a of topic.algorithms ?? []) {
    if (!onPage.has(a.id)) err(T, `animation ${a.id} is on no page`)
    for (const l of langs) {
      const where = `${T}/in/${l} ${a.id}`
      const own = packs[l].animations[a.id]
      if (!own) {
        err(where, 'no code for this animation')
        continue
      }
      const { code, words: w } = animationOf(own)
      const tags = new Set([...code.matchAll(/@([\w,-]+)\s*$/gm)].flatMap((m) => m[1].split(',')))
      try {
        const frames = a.run(defaultsOf(a), l, w)
        if (!frames.length) err(where, 'records no frames')
        for (const f of frames) if (!f.note) err(where, `a frame with no note (step ${f.step})`)
        for (const s of new Set(frames.map((f) => f.step))) if (!tags.has(s)) err(where, `no line is tagged @${s}`)
      } catch (e) {
        err(where, `throws: ${e.message}`)
      }
    }
  }
  for (const l of langs) for (const id of Object.keys(packs[l].animations)) if (!(topic.algorithms ?? []).some((a) => a.id === id)) err(`${T}/in/${l}`, `code for animation "${id}", which does not exist`)

  /* ── The questions, as each language asks them ── */
  for (const l of langs) {
    for (const id of Object.keys(packs[l].questions ?? {})) {
      const q = topic.questions.find((x) => x.id === id)
      if (!q) {
        err(`${T}/in/${l}`, `question "${id}" does not exist`)
        continue
      }
      const own = questionIn(q, packs[l], l)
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
        if (b.ask && !(ask.answer >= 0 && ask.answer < ask.options.length)) err(where, `${l} prediction: answer out of range`)
        later(l, where, async () => {
          const r = await runProgram(l, it.code, b.stdin)
          if (record) console.log(`--- ${where} [${l}]\n${r.stdout}`)
          return faultOf(r, it.out)
        })
      }

      if (part === 'breaks') {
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
        later(l, `${where} fix`, async () => faultOf(await runProgram(l, it.fix, b.stdin), it.out))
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
        const passes = (r, t) => !r.refused && !r.ended && r.status === 0 && tidy(r.stdout, b.exact) === tidy(t.output, b.exact)
        b.tests.forEach((t, n) =>
          later(l, where, async () => {
            const r = await runProgram(l, solution, t.input)
            return passes(r, t) ? null : `solution, test ${n + 1}: ${faultOf(r, t.output) ?? 'wrong spaces'}`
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
  return labs
}
