/**
 * The checks of a stop's practice set (docs/languages/PLAN.md §10;
 * client/src/learn/content/languages/practice/README.md), used by verify.mjs:
 * four programs in every language, each really run on every test, with a start
 * that builds and does not pass yet, and known mistakes that print exactly
 * what the page says.
 */
import { stopFaults, stopped, stopWord } from './lesson-format.mjs'

const SAY_WORDS = 25
const IDIOM_WORDS = 20
const TASK_WORDS = 45
const HINT_WORDS = 25
const words = (md = '') => md.replace(/[*#>_`|-]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
const tidy = (s, exact) => (exact ? s.replace(/\n+$/, '') : s.split('\n').map((l) => l.trimEnd()).join('\n').trim())

/** `before`: the stops of the path up to this one. `taken`: the ids and titles of the stop's own programs and questions. */
export function checkPractice({ S, topic, before, taken, set, packs, solutions, slips, langs, KINDS, err, runs, checks, runProgram, faultOf, FOREVER }) {
  const later = (l, where, work) => {
    if (runs(l)) checks.push(work().then((bad) => bad && err(where, `${l} ${bad}`)))
  }
  for (const l of langs) {
    if (!packs[l]) err(S, `no in/${l}.ts`)
    else if (packs[l].lang !== l) err(`${S}/in/${l}`, `says lang: '${packs[l].lang}'`)
  }
  const have = langs.filter((l) => packs[l])
  if (set.topic !== topic) err(S, `says topic: '${set.topic}'`)
  if (set.problems.map((p) => p.kind).join() !== KINDS.join()) err(S, `its kinds are ${set.problems.map((p) => p.kind).join(', ')}; a set has ${KINDS.join(', ')}`)

  for (const p of set.problems) {
    const where = `${S} "${p.id}"`
    if (!/^[a-z0-9-]+$/.test(p.id) || set.problems.filter((x) => x.id === p.id).length > 1) err(where, 'needs an id of its own')
    if (taken.ids.has(p.id)) err(where, 'the lesson already has something with this id')
    if (taken.titles.has(p.title.toLowerCase())) err(where, 'the lesson already has a program with this title')
    // The first stop has nothing before it: its mix joins two pages of its own.
    if (p.kind === 'mix' && before.length > 1 && !before.slice(0, -1).includes(p.stop)) err(where, `its \`stop\` is ${p.stop}; name one that comes earlier on the path`)
    if (p.kind !== 'mix' && p.stop) err(where, 'only a mix names a stop')
    if (words(p.task) > TASK_WORDS || /\n/.test(p.task)) err(where, `its task has ${words(p.task)} words; one line, at most ${TASK_WORDS}`)
    if (p.hints.length !== 3 || p.hints.some((h) => !h.trim() || words(h) > HINT_WORDS)) err(where, `needs three hints of at most ${HINT_WORDS} words`)
    // Before input is taught there is one test and nothing to read.
    const still = p.tests.length === 1 && p.tests[0].input === '' && before.length === 1
    if (!still) {
      if (p.tests.length < 3) err(where, 'needs three tests or more')
      if (new Set(p.tests.map((t) => t.output)).size < 2) err(where, 'every test has the same answer, so printing it passes')
      if (new Set(p.tests.map((t) => t.input)).size < p.tests.length) err(where, 'two tests have the same input')
    }
    for (const s of p.slips) {
      const name = `slip "${s.id}"`
      if (s.out.length !== p.tests.length) err(where, `${name}: ${s.out.length} outputs for ${p.tests.length} tests`)
      if (s.out.every((o, i) => typeof o === 'string' && tidy(o, p.exact) === tidy(p.tests[i]?.output ?? '', p.exact))) err(where, `${name} passes every test`)
      for (const f of stopFaults(s, langs)) err(where, `${name}: ${f}`)
      if (!s.say?.trim() || words(s.say) > SAY_WORDS) err(where, `${name}: its reply has ${words(s.say)} words; from 1 to ${SAY_WORDS}`)
      if (p.slips.some((o) => o !== s && (o.id === s.id || JSON.stringify(o.out) === JSON.stringify(s.out)) && have.some((l) => (!o.langs || o.langs.includes(l)) && (!s.langs || s.langs.includes(l))))) err(where, `${name} has a twin`)
    }
  }

  const passes = (p, r, t) => !r.refused && !r.ended && r.status === 0 && tidy(r.stdout, p.exact) === tidy(t.output, p.exact)
  for (const l of have) {
    for (const [file, map] of [['in', packs[l].tasks], ['solutions', solutions[l]], ['slips', slips[l]]]) for (const id of Object.keys(map ?? {})) if (!set.problems.some((p) => p.id === id)) err(`${S}/${file}/${l}`, `"${id}" does not exist`)
    for (const p of set.problems) {
      const where = `${S} "${p.id}"`
      const own = packs[l].tasks[p.id]
      const solution = solutions[l]?.[p.id]
      if (!own || !solution) {
        err(where, `not written in ${l}`)
        continue
      }
      if (!own.idiom?.trim() || words(own.idiom) > IDIOM_WORDS) err(where, `${l} idiom: ${words(own.idiom)} words; from 1 to ${IDIOM_WORDS}`)
      p.tests.forEach((t, i) =>
        later(l, where, async () => {
          const r = await runProgram(l, solution, t.input)
          return passes(p, r, t) && !r.layout && !r.noise ? null : `solution, test ${i + 1}: ${faultOf(r, t.output, { tidy: true })}`
        }),
      )
      later(l, where, async () => {
        const rs = await Promise.all(p.tests.map((t) => runProgram(l, own.starter, t.input, FOREVER)))
        if (rs[0].refused) return `what it starts from does not compile:\n${rs[0].refused}`
        if (rs[0].layout) return `what it starts from is not laid out as gofmt leaves it:\n${rs[0].layout}`
        return rs.every((r, i) => passes(p, r, p.tests[i])) ? 'what it starts from already passes every test' : null
      })
      const mine = slips[l]?.[p.id] ?? {}
      const wanted = p.slips.filter((s) => !s.langs || s.langs.includes(l))
      if (wanted.length < 2) err(where, `${l} has ${wanted.length} slips; two or more in every language`)
      for (const s of Object.keys(mine)) if (!wanted.some((x) => x.id === s)) err(where, `slips/${l}.ts has "${s}", which the page does not name for ${l}`)
      for (const s of wanted) {
        if (!mine[s.id]) {
          err(where, `no program for slip "${s.id}" in slips/${l}.ts`)
          continue
        }
        p.tests.forEach((t, i) =>
          later(l, `${where} slip "${s.id}"`, async () => {
            const r = await runProgram(l, mine[s.id], t.input, s.out[i] === null ? FOREVER : undefined)
            if (r.refused) return `does not compile:\n${r.refused}`
            if (s.out[i] === null) return r.ended ? null : `test ${i + 1}: should never stop, but it ends`
            if (s.out[i] && typeof s.out[i] === 'object') return stopped(r, s.out[i], l) ? null : `test ${i + 1}: should stop with ${JSON.stringify(stopWord(s.out[i], l))}, but it ${r.ended ? 'never stops' : r.status ? `says:\n${r.said}` : `prints ${JSON.stringify(r.stdout.slice(0, 300))}`}`
            if (r.ended || r.status !== 0) return `test ${i + 1}: ${r.ended ? 'never stops' : `exited with ${r.status}:\n${r.said}`}`
            return tidy(r.stdout, p.exact) === tidy(s.out[i], p.exact) ? null : `test ${i + 1}: prints ${JSON.stringify(r.stdout.slice(0, 400))}, not ${JSON.stringify(s.out[i])}`
          }),
        )
      }
    }
  }
}
