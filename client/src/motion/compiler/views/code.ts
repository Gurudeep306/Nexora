/* Nexora Motion, compiler: the pictures of chapter 8 (Part G). How to write one: docs/ui/compiler-figures.md. The work is in ../icg/. */
import { access, place, sizes, type Place } from '../icg/arrays.ts'
import { evaluate, form, oneRegister, shed, tables, toPostfix, translate, walk } from '../icg/expressions.ts'
import { condition, patches, shape, SHAPE_NAMES, statement } from '../icg/jumps.ts'
import { USUAL, type Strength } from '../icg/lang.ts'
import { count, meet, phis, rename, turns } from '../icg/names.ts'
import { askPostfix, askSsa, askTargets, askTriples } from '../icg/tasks.ts'
import { view, type Control, type Views } from '../view.ts'

const expr = (tries: string[], max = 40, label = 'Your own expression'): Control => ({ kind: 'text', key: 'expr', label, tries, max })
const pick = (key: string, label: string, options: [string, string][], value?: string): Control => ({ kind: 'choice', key, label, options, ...(value ? { value } : {}) })
const lines = (label: string, tries: { name: string; lines: string[] }[], max = 160): Control => ({ kind: 'lines', key: 'lines', label, tries, max })

type Tries = { tries: string[] }
/** Strong to weak: each group is [operators, side]. */
type Groups = [ops: string[], side: 'L' | 'R'][]
const strengthOf = (g?: Groups): Strength => (g ? Object.fromEntries(g.flatMap(([ops, side], i) => ops.map((o) => [o, [6 - i, side] as [number, 'L' | 'R']]))) : USUAL)

const FORMS: [string, string][] = [['tree', 'Tree'], ['dag', 'DAG'], ['postfix', 'Postfix'], ['code', 'Three-address'], ['symbols', 'Symbol table']]
const TABLES: [string, string][] = [['quads', 'Quadruples'], ['triples', 'Triples'], ['indirect', 'Indirect triples']]

export const views: Views = {
  forms: view<Tries & { form?: string }>({
    controls: (d) => [expr(d.tries), pick('form', 'Form', FORMS, d.form)],
    make: (_, i) => form(i.expr, i.form),
  }),
  shed: view<Tries>({ controls: (d) => [expr(d.tries, 24)], make: (_, i) => shed(i.expr) }),
  postfix: view<Tries & { strength?: Groups }>({ controls: (d) => [expr(d.tries)], make: (d, i) => toPostfix(i.expr, strengthOf(d.strength)) }),
  evaluate: view<Tries>({ controls: (d) => [expr(d.tries, 40, 'Your own postfix form')], make: (_, i) => evaluate(i.expr) }),
  walk: view<Tries & { order?: string }>({
    controls: (d) => [expr(d.tries), pick('order', 'Order', [['postfix', 'Postfix'], ['prefix', 'Prefix']], d.order)],
    make: (_, i) => walk(i.expr, i.order),
  }),
  translate: view<Tries & { reuse?: boolean }>({
    controls: (d) => [expr(d.tries), ...(d.reuse ? [pick('names', 'Names', [['new', 'New name each time'], ['reuse', 'Use names again']], 'reuse')] : [])],
    make: (_, i) => translate(i.expr, i.names === 'reuse'),
  }),
  register: view<Tries & { keep?: boolean }>({
    controls: (d) => [expr(d.tries, 40, 'Your own assignment'), ...(d.keep ? [pick('keep', 'Loads', [['all', 'Always load'], ['keep', 'Remember the register']], 'keep')] : [])],
    make: (_, i) => oneRegister(i.expr, i.keep === 'keep'),
  }),
  tables: view<Tries & { swap?: [number, number]; form?: string }>({
    // Only our own expression has two lines that may change places.
    controls: (d) => [expr(d.tries), pick('form', 'Table', TABLES, d.form)],
    make: (d, i) => tables(i.expr, i.form, i.expr === d.tries[0] ? d.swap : undefined),
  }),
  place: view<Place & { at: [number, number]; order?: string; choose?: boolean }>({
    controls: (d) => {
      const [a, b] = d.low ?? [0, 0]
      return [
        { kind: 'number', key: 'i', label: 'row', min: a, max: a + d.rows - 1, value: d.at[0] },
        { kind: 'number', key: 'j', label: 'column', min: b, max: b + d.cols - 1, value: d.at[1] },
        pick('order', 'Stored', [['row', 'By rows'], ['column', 'By columns']], d.order),
      ]
    },
    make: (d, i) => place(d, Number(i.i), Number(i.j), i.order !== 'column'),
  }),
  sizes: view<Tries>({ controls: (d) => [expr(d.tries, 24, 'Your own multipliers')], make: (_, i) => sizes(i.expr) }),
  access: view<Tries & { bytes?: string }>({
    controls: (d) => [expr(d.tries, 20, 'Your own array'), pick('bytes', 'Element', [['4', 'int, 4 bytes'], ['1', 'char, 1 byte'], ['8', 'double, 8 bytes']], d.bytes)],
    make: (_, i) => access(i.expr, Number(i.bytes)),
  }),
  condition: view<Tries & { values: string[]; mode?: string }>({
    controls: (d) => [expr(d.tries), { kind: 'text', key: 'values', label: 'Your own values', tries: d.values, max: 40 }, pick('mode', 'Way', [['full', 'Work out everything'], ['short', 'Stop early']], d.mode)],
    make: (_, i) => condition(i.expr, i.values, i.mode),
  }),
  shape: view<{ kinds?: string[] }>({
    controls: (d) => [pick('kind', 'Statement', (d.kinds ?? SHAPE_NAMES).map((k) => [k, k]))],
    make: (_, i) => shape(i.kind),
  }),
  statement: view<{ programs: { name: string; lines: string[] }[]; values: string; mode?: string }>({
    controls: (d) => [lines('Your own statement', d.programs), { kind: 'text', key: 'values', label: 'Your own start values', tries: [d.values], max: 40 }, pick('mode', 'Show', [['write', 'Write the code'], ['run', 'Run it']], d.mode)],
    make: (_, i) => statement(i.lines, i.mode, i.values),
  }),
  backpatch: view<Tries & { use?: string }>({
    controls: (d) => [expr(d.tries), pick('use', 'Used in', [['alone', 'Expression'], ['if', 'if'], ['while', 'while']], d.use)],
    make: (_, i) => patches(i.expr, i.use),
  }),
  ssa: view<{ programs: { name: string; lines: string[] }[] }>({ controls: (d) => [lines('Your own lines', d.programs)], make: (_, i) => rename(i.lines) }),
  count: view<{ programs: { name: string; lines: string[] }[] }>({ controls: (d) => [lines('Your own lines, or one expression', d.programs)], make: (_, i) => count(i.lines) }),
  meet: view<{ test: string; yes: string; no: string; phi: string; from: [string, string] }>({
    controls: () => [pick('way', 'The test is', [['true', 'True'], ['false', 'False']])],
    make: (d, i) => meet(d, i.way),
  }),
  turns: view<{ turns: number }>({ controls: (d) => [{ kind: 'number', key: 'n', label: 'turns', min: 1, max: 5, value: d.turns }], make: (_, i) => turns(Number(i.n)) }),
  phis: view<{ programs: { name: string; lines: string[] }[] }>({ controls: (d) => [lines('Your own program', d.programs)], make: (_, i) => phis(i.lines) }),
  'ask-postfix': view<{ expr: string }>({ task: askPostfix }),
  'ask-triples': view<{ expr: string; gaps: { row: number; options: string[] }[] }>({ task: askTriples }),
  'ask-targets': view<{ program: string; values: string }>({ task: askTargets }),
  'ask-ssa': view<{ lines: string[]; options: string[][] }>({ task: askSsa }),
}
