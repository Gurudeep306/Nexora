/**
 * The checks of a stage's checkpoint (docs/languages/PLAN.md §10;
 * client/src/learn/content/languages/checkpoints/README.md), used by verify.mjs:
 * everything is there in every language, each step really needs new work, each
 * known mistake prints what the page says, and the answer to every question
 * comes from a real run of its code, in both of its forms.
 */
import { stopFaults, stopWord, stopped } from './lesson-format.mjs'

const SAY_WORDS = 25
const IDIOM_WORDS = 20
const TASK_WORDS = 45
const words = (md = '') => md.replace(/[*#>_`|-]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length

const indent = (code, by) => code.replace(/^(?=.)/gm, by)
const GO_PACKAGES = ['bufio', 'cmp', 'errors', 'fmt', 'maps', 'math', 'os', 'slices', 'sort', 'strconv', 'strings']
/** A question shows only the lines that matter; this is the complete program around them. */
export const FRAME = {
  c: (top, code) => `#include <math.h>\n#include <stdbool.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n${top}int main(void) {\n${indent(code, '    ')}\n    return 0;\n}\n`,
  cpp: (top, code) => `#include <algorithm>\n#include <fstream>\n#include <functional>\n#include <iomanip>\n#include <iostream>\n#include <map>\n#include <numeric>\n#include <set>\n#include <stdexcept>\n#include <string>\n#include <unordered_map>\n#include <unordered_set>\n#include <vector>\n\n${top}int main() {\n${indent(code, '    ')}\n}\n`,
  java: (top, code) => `import java.io.*;\nimport java.nio.file.*;\nimport java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n\npublic class Main {\n${indent(top, '    ')}    public static void main(String[] args) throws IOException {\n${indent(code, '        ')}\n    }\n}\n`,
  python: (top, code) => {
    const all = top + code
    return `${/@dataclass/.test(all) ? 'from dataclasses import dataclass\n' : ''}${/\bEnum\b/.test(all) ? 'from enum import Enum\n' : ''}${top}${code}\n`
  },
  js: (top, code) => `${top}${code}\n`,
  go: (top, code) => {
    const used = GO_PACKAGES.filter((p) => new RegExp(`\\b${p}\\.`).test(top + code))
    return `package main\n\nimport (\n${used.map((p) => `\t"${p}"\n`).join('')})\n\n${top}func main() {\n${indent(code, '\t')}\n}\n`
  },
  rust: (top, code) => `${/Hash(Map|Set)|BTree/.test(top + code) ? '#[allow(unused_imports)]\nuse std::collections::{BTreeMap, BTreeSet, HashMap, HashSet};\n\n' : ''}${top}fn main() {\n${indent(code, '    ')}\n}\n`,
}

export function checkCheckpoint({ C, stops, c, packs, solutions, slips, langs, shape, err, runs, checks, runProgram, faultOf, FOREVER }) {
  const { ask, markAnswer, runText, PASS } = shape
  const tidy = (s, exact) => (exact ? s.replace(/\n+$/, '') : s.split('\n').map((l) => l.trimEnd()).join('\n').trim())
  const later = (l, where, work) => {
    if (runs(l)) checks.push(work().then((bad) => bad && err(where, `${l} ${bad}`)))
  }
  for (const l of langs) {
    if (!packs[l]) err(C, `no in/${l}.ts`)
    else if (packs[l].lang !== l) err(`${C}/in/${l}`, `says lang: '${packs[l].lang}'`)
  }
  const have = langs.filter((l) => packs[l])

  /* ── Shape ── */
  if (c.steps.length !== 4) err(C, `${c.steps.length} steps; a build has 4`)
  if (c.questions.length !== 10) err(C, `${c.questions.length} questions; Prove it has 10`)
  if (c.tasks.length !== 2) err(C, `${c.tasks.length} programs; Prove it has 2`)
  const all = [...c.steps, ...c.tasks]
  const ids = [...all, ...c.questions].map((x) => x.id)
  for (const id of new Set(ids)) {
    if (ids.filter((x) => x === id).length > 1) err(C, `"${id}" is there twice`)
    if (!/^[a-z0-9-]+$/.test(id) || id === 'prove' || id === 'known') err(C, `"${id}" can't be an id`)
  }
  const last = c.steps[3].tests[0]
  const shown = runText(c.run)
  if (shown.input !== last.input) err(C, `the run types ${JSON.stringify(shown.input)}, but the last step's first test gives ${JSON.stringify(last.input)}`)
  if (shown.output !== last.output) err(C, `the run prints ${JSON.stringify(shown.output)}, but the last step's first test wants ${JSON.stringify(last.output)}`)
  const added = new Set(c.run.flatMap((x) => (x.out ?? []).map(([, n]) => n)))
  for (const n of [1, 2, 3, 4]) if (!added.has(n)) err(C, `the run shows nothing that step ${n} adds`)
  for (const s of stops) if (!c.questions.some((q) => q.stop === s)) err(C, `no question on ${s}`)
  for (const s of [...c.questions.map((q) => q.stop), ...c.tasks.flatMap((t) => t.stops)]) if (!stops.includes(s)) err(C, `"${s}" is not a stop of this stage`)
  // Reading alone must not be enough: most answers are worked out and typed, not picked.
  const typed = c.questions.filter((q) => q.kind === 'type').length
  if (typed < 5) err(C, `${typed} questions to type; at least 5, so guessing can't pass`)
  if (c.questions.filter((q) => q.kind === 'pick').length > 10 - PASS + 1) err(C, 'too many questions to pick from')

  for (const t of all) {
    const where = `${C} "${t.id}"`
    if (words(t.task) > TASK_WORDS) err(where, `its task has ${words(t.task)} words; at most ${TASK_WORDS}`)
    if (t.tests.length < 3) err(where, 'needs three tests or more')
    if (new Set(t.tests.map((x) => x.output)).size < 2) err(where, 'every test has the same answer, so printing it passes')
    if (c.steps.includes(t) && t.hints?.length !== 3) err(where, 'needs three hints')
    for (const s of t.slips) {
      const name = `slip "${s.id}"`
      if (s.out.length !== t.tests.length) err(where, `${name}: ${s.out.length} outputs for ${t.tests.length} tests`)
      if (s.out.every((o, i) => typeof o === 'string' && tidy(o, t.exact) === tidy(t.tests[i]?.output ?? '', t.exact))) err(where, `${name} passes every test`)
      for (const p of stopFaults(s, have)) err(where, `${name}: ${p}`)
      if (!s.say?.trim() || words(s.say) > SAY_WORDS) err(where, `${name}: its reply has ${words(s.say)} words; from 1 to ${SAY_WORDS}`)
      if (t.slips.some((o) => o !== s && (o.id === s.id || JSON.stringify(o.out) === JSON.stringify(s.out)) && have.some((l) => (!o.langs || o.langs.includes(l)) && (!s.langs || s.langs.includes(l))))) err(where, `${name} has a twin`)
    }
  }

  /* ── The programs ── */
  const passes = (t, r, x) => !r.refused && !r.ended && r.status === 0 && tidy(r.stdout, t.exact) === tidy(x.output, t.exact)
  for (const l of have) {
    const p = packs[l]
    for (const id of Object.keys(p.tasks)) if (!c.tasks.some((t) => t.id === id)) err(`${C}/in/${l}`, `task "${id}" does not exist`)
    for (const id of Object.keys(p.questions)) if (!c.questions.some((q) => q.id === id)) err(`${C}/in/${l}`, `question "${id}" does not exist`)
    all.forEach((t, n) => {
      const where = `${C} "${t.id}"`
      const solution = solutions[l]?.[t.id]
      if (!solution) return err(where, `no solution in solutions/${l}.ts`)
      if (!p.idioms[t.id]?.trim() || words(p.idioms[t.id]) > IDIOM_WORDS) err(where, `${l} idiom: from 1 to ${IDIOM_WORDS} words`)
      t.tests.forEach((x, i) =>
        later(l, where, async () => {
          const r = await runProgram(l, solution, x.input)
          return passes(t, r, x) && !r.layout && !r.noise ? null : `solution, test ${i + 1}: ${faultOf(r, x.output, { tidy: true })}`
        }),
      )
      // What the editor opens with: it builds, and there is still something to do.
      const start = n === 0 ? p.starter : n < 4 ? solutions[l][c.steps[n - 1].id] : p.tasks[t.id]?.starter
      if (!start) return err(where, `${l} has no program to start from`)
      later(l, where, async () => {
        const rs = await Promise.all(t.tests.map((x) => runProgram(l, start, x.input, FOREVER)))
        if (rs[0].refused) return `what it starts from does not compile:\n${rs[0].refused}`
        return rs.every((r, i) => passes(t, r, t.tests[i])) ? 'what it starts from already passes every test' : null
      })
      const mine = slips[l]?.[t.id] ?? {}
      const wanted = t.slips.filter((s) => !s.langs || s.langs.includes(l))
      if (wanted.length < 2) err(where, `${l} has ${wanted.length} slips; two or more in every language`)
      for (const s of Object.keys(mine)) if (!wanted.some((x) => x.id === s)) err(where, `slips/${l}.ts has "${s}", which the page does not name for ${l}`)
      for (const s of wanted) {
        if (!mine[s.id]) {
          err(where, `no program for slip "${s.id}" in slips/${l}.ts`)
          continue
        }
        t.tests.forEach((x, i) =>
          later(l, `${where} slip "${s.id}"`, async () => {
            const r = await runProgram(l, mine[s.id], x.input, s.out[i] === null ? FOREVER : undefined)
            if (r.refused) return `does not compile:\n${r.refused}`
            if (s.out[i] === null) return r.ended ? null : `test ${i + 1}: should never stop, but it ends`
            if (typeof s.out[i] === 'object' && !r.ended) return stopped(r, s.out[i], l) ? null : `test ${i + 1}: should stop with ${JSON.stringify(stopWord(s.out[i], l))}, but it ${r.status ? `says:\n${r.said}` : `prints ${JSON.stringify(r.stdout.slice(0, 400))}`}`
            if (r.ended || r.status !== 0) return `test ${i + 1}: ${r.ended ? 'never stops' : `exited with ${r.status}:\n${r.said}`}`
            return tidy(r.stdout, t.exact) === tidy(s.out[i], t.exact) ? null : `test ${i + 1}: prints ${JSON.stringify(r.stdout.slice(0, 400))}, not ${JSON.stringify(s.out[i])}`
          }),
        )
      }
    })

    /* ── The questions, in both forms ── */
    for (const q of c.questions) {
      const where = `${C} question "${q.id}"`
      const own = p.questions[q.id]
      if (!own && q.kind !== 'pick') {
        err(where, `not in in/${l}.ts`)
        continue
      }
      const answers = [0, 1].map((form) => {
        const a = ask(q, own, form)
        const at = `${where} form ${form + 1}`
        for (const text of [a.q, a.code, a.why, ...(a.options ?? []), ...(a.miss ?? []), ...Object.values(a.wrong ?? {})]) if (/\{=|undefined/.test(text)) err(at, `${l} has an empty gap: ${JSON.stringify(text)}`)
        if (!a.why.trim()) err(at, `${l} has no reason`)
        // The gaps are filled in both parts, so they are put together from the parts.
        const parts = own && ['top', 'code'].map((k) => ask(q, { ...own, top: undefined, code: own[k] ?? '' }, form).code)
        const program = (top, body) => FRAME[l](top ? `${top}\n\n` : '', body)
        if (a.kind === 'type') {
          if (/\n./.test(a.out)) err(at, 'the answer is more than one line: it is typed in one field')
          for (const w of Object.keys(a.wrong)) if (markAnswer(a, w).ok) err(at, `${l} "${w}" is said to be wrong, but it is the answer`)
          if (!Object.keys(a.wrong).length) err(at, `${l} answers no wrong belief`)
          later(l, at, async () => {
            const r = await runProgram(l, program(...parts), a.stdin)
            return r.refused || r.ended || r.status !== 0 ? faultOf(r, '', { clean: false }) : markAnswer(a, r.stdout).ok ? null : `prints ${JSON.stringify(r.stdout.slice(0, 200))}, not ${JSON.stringify(a.out)}`
          })
          return a.out
        }
        if (a.kind === 'pick') {
          if (a.options.length < 3 || a.miss.length !== a.options.length) err(at, `${l}: three options or more, and a \`miss\` for each`)
          else a.miss.forEach((m, i) => (i === a.answer) === !!m.trim() && err(at, `${l}: \`miss\` ${i + 1} should ${i === a.answer ? 'be empty' : 'say why it is wrong'}`))
          if (own) {
            if (!own.prints) err(at, `${l} shows code, but not what it \`prints\``)
            else later(l, at, async () => faultOf(await runProgram(l, program(...parts), a.stdin), own.prints[form], { clean: false }))
          }
          return a.options[a.answer]
        }
        const code = a.code.split('\n')
        for (const n of a.lines) if (!code[n - 1]?.trim()) err(at, `${l} line ${n} is empty or not there`)
        if (!a.lines.length || own.fix === undefined) err(at, `${l} needs \`line\` and \`fix\``)
        else {
          const above = parts[0] ? parts[0].split('\n').length + 1 : 0
          const fixed = code.with(a.lines[0] - 1, ask(q, { code: own.fix }, form).code || own.fix)
          const cut = (all) => (above ? program(all.slice(0, above - 1).join('\n'), all.slice(above).join('\n')) : program('', all.join('\n')))
          later(l, at, async () => {
            const r = await runProgram(l, cut(code), a.stdin, FOREVER)
            return !r.refused && !r.ended && r.status === 0 && tidy(r.stdout) === tidy(a.want) ? 'already prints the right thing: no line is wrong' : r.refused ? `does not compile: the mistake must be one that runs\n${r.refused}` : null
          })
          later(l, `${at} fixed`, async () => {
            const r = await runProgram(l, cut(fixed), a.stdin, FOREVER)
            return !r.refused && !r.ended && r.status === 0 && tidy(r.stdout) === tidy(a.want) ? null : (faultOf(r, a.want, { clean: false }) ?? 'prints something else')
          })
        }
        return a.want
      })
      if (q.kind !== 'pick' && answers[0] === answers[1]) err(where, `${l}: both forms have the same answer`)
    }
  }
}
