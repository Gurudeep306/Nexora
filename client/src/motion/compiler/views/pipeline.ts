/* Nexora Motion, compiler: the pictures of chapter 1 (Part A). How to write one: docs/ui/compiler-figures.md. */
import { view, type Views } from '../view.ts'
import { INSIDE, phases } from '../pipeline/phases.ts'
import { assembler, bridge, ends, fault, linking, match, scopes, store, table } from '../pipeline/stories.ts'
import { checkC, STAGES } from '../pipeline/c.ts'
import { FACTS } from '../pipeline/facts.ts'
import { link, type ObjectFile } from '../pipeline/link.ts'
import { bindings } from '../pipeline/names.ts'

interface Program {
  name: string
  lines: string[]
}
const program = (tries: Program[]) => [{ kind: 'lines' as const, key: 'code', label: 'Your own program', tries, max: 300 }]
const rows = (text: string, most: number) => {
  const l = text.split('\n').map((x) => x.trim()).filter(Boolean)
  if (!l.length || l.length > most) throw new Error(`Write 1 to ${most} lines.`)
  return l
}
const NOBODY = 'No phase'

export const views: Views = {
  phases: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'line', label: 'Your own assignment', tries: d.tries, max: 40 }],
    make: (_, i) => phases(i.line),
  }),
  inside: view<{ show?: string[] }>({
    controls: (d) => (d.show ?? Object.keys(INSIDE)).length > 1 ? [{ kind: 'choice', key: 'phase', label: 'Look inside', options: (d.show ?? Object.keys(INSIDE)).map((k) => [k, INSIDE[k].name]) }] : [],
    make: (d, i) => INSIDE[i.phase ?? d.show![0]].make(),
  }),
  match: view<{ left: string[]; claims: Record<string, string[]>; heads?: [string, string] }>({
    problems: (d) =>
      Object.entries(d.claims).flatMap(([k, c]) => [
        ...(c.length === d.left.length ? [] : [`claim ${k} has ${c.length} pairs; ${d.left.length} are needed`]),
        ...c.filter((r) => !FACTS.some((f) => f[1] === r)).map((r) => `${r} is in no fact (compiler/pipeline/facts.ts)`),
      ]),
    controls: (d) => (Object.keys(d.claims).length > 1 ? [{ kind: 'choice', key: 'claim', label: 'Test an option', options: Object.keys(d.claims).map((k) => [k, k]) }] : []),
    make: (d, i) => match(d.left, d.claims[i.claim ?? Object.keys(d.claims)[0]], d.heads ?? ['Phase', 'Goes with']),
  }),
  bridge: view<{ languages?: number; machines?: number }>({
    controls: (d) => [
      { kind: 'number', key: 'languages', label: 'Languages', min: 1, max: 4, value: d.languages ?? 3 },
      { kind: 'number', key: 'machines', label: 'Machines', min: 1, max: 4, value: d.machines ?? 3 },
    ],
    make: (_, i) => bridge(Number(i.languages), Number(i.machines)),
  }),
  ends: view<{ change?: string }>({
    controls: (d) => [{ kind: 'choice', key: 'change', label: 'What is new?', options: [['machine', 'A new machine'], ['language', 'A new language']], value: d.change ?? 'machine' }],
    make: (_, i) => ends(i.change),
  }),
  fault: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'line', label: 'Your own line of C', tries: d.tries, max: 48 }],
    make: (_, i) => {
      if (!i.line) throw new Error('Write a line of C first.')
      return fault(i.line)
    },
  }),
  who: view<{ line: string; ask?: string; clue?: string }>({
    task: (d) => {
      const right = checkC(d.line).stage ?? NOBODY
      return {
        ask: d.ask ?? `Which phase reports the error in: ${d.line}`,
        clue: d.clue ?? 'Ask in order. Are all pieces tokens? Do they stand in a legal order? Are the names known and the types right?',
        gaps: [{ key: 'phase', label: 'First phase that refuses it', options: [...STAGES, NOBODY] }],
        answer: { phase: right },
        check: ({ phase }) => (phase === right ? { ok: true, say: right === NOBODY ? 'Right. The line is correct C.' : `Right. ${checkC(d.line).why}` } : { ok: false, say: 'Not this one. Watch the line go from phase to phase.', show: fault(d.line) }),
      }
    },
  }),
  table: view<{ tries: Program[] }>({
    controls: (d) => program(d.tries),
    make: (_, i) => table(rows(i.code, 5)),
  }),
  scopes: view<{ tries: Program[] }>({
    controls: (d) => program(d.tries),
    make: (_, i) => scopes(rows(i.code, 12)),
  }),
  bind: view<{ lines: string[]; use: number; name: string }>({
    task: (d) => {
      const b = bindings(d.lines).find((x) => x.line === d.use && x.name === d.name)!
      const options = [...d.lines.flatMap((l, i) => (/^(int|char|float|double)\b/.test(l) ? [`line ${i + 1}: ${l}`] : [])), 'no declaration']
      const right = options.find((o) => o.startsWith(`line ${b.to}:`)) ?? 'no declaration'
      return {
        ask: `Which declaration does ${d.name} in line ${d.use} mean? The lines are ${d.lines.map((l, i) => `${i + 1}: ${l}`).join('  ')}`,
        clue: 'Take away every block that is already closed. Then go outwards from the use.',
        gaps: [{ key: 'line', label: `${d.name} means`, options }],
        answer: { line: right },
        check: ({ line }) => (line === right ? { ok: true, say: 'Right. It is the nearest declaration in a block that is still open.' } : { ok: false, say: 'Not this one. Watch the tables open and close.', show: scopes(d.lines) }),
      }
    },
  }),
  store: view<{ names: string[]; goal: string; how?: string }>({
    controls: (d) => [
      { kind: 'choice', key: 'how', label: 'Made of', options: [['list', 'List'], ['tree', 'Search tree'], ['hash', 'Hash table']], value: d.how },
      { kind: 'choice', key: 'goal', label: 'Find', options: [...new Set([d.goal, d.names[0], d.names.at(-1)!])].map((n) => [n, n]) },
    ],
    make: (d, i) => store(d.names, i.how, i.goal),
  }),
  linking: view<{ files: ObjectFile[]; bases?: number[] }>({
    controls: (d) => ((d.bases ?? []).length > 1 ? [{ kind: 'choice', key: 'base', label: 'Loaded at', options: d.bases!.map((b) => [String(b), `Load at ${b}`]) }] : []),
    make: (d, i) => linking(d.files, Number(i.base ?? d.bases?.[0] ?? 0)),
  }),
  address: view<{ files: ObjectFile[]; base: number; name: string }>({
    task: (d) => {
      const right = String(link(d.files).names[d.name] + d.base)
      const [f, k] = d.files.flatMap((x) => (d.name in x.defines ? [[x.name, x.defines[d.name]] as const] : []))[0]
      return {
        ask: `${d.files.map((x) => `${x.name} has ${x.code.length} instructions`).join(', ')}. They are linked in this order, one word each. ${d.name} is at ${k} in ${f}. The program is loaded at ${d.base}. What is the address of ${d.name}?`,
        clue: 'Add three numbers: the place inside its file, the length of all files before it, and the load address.',
        gaps: [{ key: 'at', label: 'Address', max: 6 }],
        answer: { at: right },
        check: ({ at }) => (at.trim() === right ? { ok: true, say: `Right: ${d.base} + ${Number(right) - d.base - k} + ${k}.` } : { ok: false, say: 'Not yet. Watch the files being joined and loaded.', show: linking(d.files, d.base) }),
      }
    },
  }),
  assembler: view<{ tries: Program[]; origin?: number }>({
    controls: (d) => program(d.tries),
    make: (d, i) => assembler(rows(i.code, 7), d.origin ?? 0),
  }),
}
