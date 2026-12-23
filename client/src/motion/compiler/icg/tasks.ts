/* Nexora Motion, compiler, chapter 8: things the reader makes, each with an exact check. */
import type { Task } from '../view.ts'
import { evaluate, translate } from './expressions.ts'
import { statement } from './jumps.ts'
import { rename } from './names.ts'
import { assigns, assignText, fromPostfix, infix, NAMEOF, parse, postfix, program, ssa, statements, triples } from './lang.ts'

/** A postfix form typed with or without spaces. */
const cut = (s: string) => (s.match(/minus|not|[A-Za-z]\d*|\d+|[-+*/^]/g) ?? []).map((x) => (x === 'minus' ? 'uminus' : x))

export function askPostfix(d: { expr: string }): Task {
  const root = parse(d.expr)
  const right = postfix(root).map((x) => NAMEOF(x))
  return {
    ask: `Write the postfix form of ${infix(root)}.`,
    clue: 'Copy the operands in their order first. Then put each operator directly after its second operand is complete.',
    gaps: [{ key: 'postfix', label: 'Postfix', max: 40 }],
    answer: { postfix: right.join(' ') },
    check: ({ postfix: given }) => {
      const t = cut(given ?? '')
      if (t.map((x) => NAMEOF(x)).join(' ') === right.join(' ')) return { ok: true, say: 'Right. The operands kept their order.' }
      try {
        const tree = fromPostfix(t)
        return { ok: false, say: `That is the postfix form of ${infix(tree)}. Watch how it is read.`, show: evaluate(t.map((x) => NAMEOF(x)).join(' ')) }
      } catch (e) {
        return { ok: false, say: (e as Error).message }
      }
    },
  }
}

export function askTriples(d: { expr: string; gaps: { row: number; options: string[] }[] }): Task {
  const root = parse(d.expr)
  const rows = triples(root).map(([o, a, b], i) => `(${i}) ${NAMEOF(o)} ${a}${b ? ` ${b}` : ''}`)
  const hidden = new Set(d.gaps.map((g) => g.row))
  const body = (i: number) => rows[i].replace(/^\(\d+\) /, '')
  return {
    ask: `Fill the gaps in the triples of ${infix(root)}.`,
    lines: rows.map((r, i) => (hidden.has(i) ? `(${i}) ?` : r)),
    clue: 'Find a later line that uses the number of the gap. It tells you what the gap must give.',
    gaps: d.gaps.map((g) => ({ key: `r${g.row}`, label: `(${g.row})`, options: g.options })),
    answer: Object.fromEntries(d.gaps.map((g) => [`r${g.row}`, body(g.row)])),
    check: (given) => {
      const bad = d.gaps.find((g) => given[`r${g.row}`] !== body(g.row))
      if (!bad) return { ok: true, say: 'Right: every number points at the line that makes the value.' }
      return { ok: false, say: `Line (${bad.row}) is not right yet. Watch the code being written, one operator at a time.`, show: translate(d.expr) }
    },
  }
}

export function askTargets(d: { program: string; values: string }): Task {
  const code = statements(program(d.program))
  const jumps = code.map((c, i) => [c, i] as const).filter(([c]) => c.do.kind === 'if' || c.do.kind === 'goto')
  const labels = [...new Set(code.flatMap((c) => c.labels))]
  let n = 0
  const lines = code.map((c) => `${(c.labels.length ? `${c.labels[0]}:` : '').padEnd(4)}${c.do.kind === 'if' || c.do.kind === 'goto' ? c.text.replace(/L\d+$/, `(${++n})`) : c.text}`)
  const to = (i: number) => (jumps[i][0].do as { to: string }).to
  return {
    ask: `This is the code of ${d.program} Where does each jump go?`,
    lines,
    clue: 'Follow the false way of each test first, then the ends of the bodies.',
    gaps: jumps.map(([c], i) => ({ key: `j${i + 1}`, label: `(${i + 1}) ${c.do.kind === 'goto' ? 'goto' : c.text.replace(/ goto L\d+$/, '')}`, options: labels })),
    answer: Object.fromEntries(jumps.map((_, i) => [`j${i + 1}`, to(i)])),
    check: (given) => {
      const bad = jumps.findIndex((_, i) => given[`j${i + 1}`] !== to(i))
      if (bad < 0) return { ok: true, say: 'Right: every way leads where it should.' }
      return { ok: false, say: `Jump (${bad + 1}) goes wrong. Watch the right code run, and see where that line sends the program.`, show: statement(d.program, 'run', d.values) }
    },
  }
}

export function askSsa(d: { lines: string[]; options: string[][] }): Task {
  const text = d.lines.join('\n')
  const code = assigns(text)
  const right = ssa(code).map((r) => r.text)
  return {
    ask: 'Rename this block into SSA form.',
    lines: code.map(assignText),
    clue: 'Do the right side of a line before its left side: a read takes the old version.',
    gaps: right.map((_, i) => ({ key: `l${i + 1}`, label: `Line ${i + 1}`, options: d.options[i] })),
    answer: Object.fromEntries(right.map((r, i) => [`l${i + 1}`, r])),
    check: (given) => {
      const bad = right.findIndex((r, i) => given[`l${i + 1}`] !== r)
      if (bad < 0) return { ok: true, say: 'Right: every write is new, and every read takes the newest name.' }
      return { ok: false, say: `Line ${bad + 1} breaks a rule. Watch the names change.`, show: rename(text) }
    },
  }
}

