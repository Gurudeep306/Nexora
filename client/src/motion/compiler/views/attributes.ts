/*
  Nexora Motion, compiler: the pictures of chapter 7 (Part F). The work is in
  ../attributes/: scheme.ts reads rules in braces and carries them out,
  walks.ts, graphs.ts and checks.ts draw. How a scheme is written is at the top
  of scheme.ts; the views are listed in docs/ui/compiler-figures.md.
*/
import { chooseTask, programLesson, type ChooseData } from '../attributes/checks.ts'
import { classLesson, dependLesson, orderLesson } from '../attributes/graphs.ts'
import { runLesson, stackLesson, type RunData, type StackData } from '../attributes/walks.ts'
import { view, type Control, type Views } from '../view.ts'

interface Named {
  name: string
  lines: string[]
}
interface Tries {
  tries: string[]
  label?: string
}
const word = (d: Tries): Control[] => [{ kind: 'text', key: 'word', label: d.label ?? 'Your own input', tries: d.tries, max: 24 }]
const lines = (label: string, tries: Named[]): Control[] => [{ kind: 'lines', key: 'lines', label, tries, max: 600 }]
/** The last line of a scheme the reader writes is its input: "input: 2 + 3". */
function cutInput(text: string): [string[], string] {
  const all = text.split('\n').filter((l) => l.trim())
  const at = all.findIndex((l) => /^\s*input\s*:/i.test(l))
  if (at < 0) throw new Error('Add a line with the input, such as input: 2 + 3.')
  return [all.filter((_, i) => i !== at), all[at].replace(/^\s*input\s*:/i, '').trim()]
}

export const views: Views = {
  /** One scheme, any input: values rise, types go down, actions print, names are stored. */
  run: view<RunData & Tries>({ controls: word, make: (d, i) => runLesson(d, i.word) }),
  /** The same with the reader's own rules. */
  own: view<Omit<RunData, 'scheme'> & { schemes: (Named & Partial<RunData>)[] }>({
    controls: (d) => lines('Rules, and a line input: …', d.schemes),
    make: (d, i) => {
      const [scheme, input] = cutInput(i.lines)
      // Attributes to show: those of the example, or for the reader's own rules the ones the rules set.
      const known = d.schemes.find((s) => s.lines.join('\n') === i.lines)
      const set = [...new Set(scheme.join(' ').match(/\.\s*(\w+)\s*=(?!=)/g)?.map((t) => t.replace(/[.\s=]/g, '')) ?? [])]
      return runLesson({ ...d, ...known, scheme, show: known?.show ?? d.show ?? set.slice(0, 2) }, input)
    },
  }),
  /** The same work on a parser's stack. */
  stack: view<StackData & Tries>({ controls: word, make: (d, i) => stackLesson(d, i.word) }),
  /** S-attributed, L-attributed, both or neither. */
  classes: view<{ schemes: Named[] }>({ controls: (d) => lines('One line for each production', d.schemes), make: (_, i) => classLesson(i.lines.split('\n')) }),
  /** The attributes of one tree, and an order for them. */
  depend: view<{ scheme: string[] } & Tries>({ controls: word, make: (d, i) => dependLesson(d.scheme, i.word) }),
  /** A dependency graph given by its arrows. */
  orders: view<{ nodes: Record<string, [number, number]>; arrows: [string, string][] }>({ make: orderLesson }),
  /** A small program against the grammar and the symbol table. */
  names: view<{ programs: Named[] }>({ controls: (d) => lines('Your own program', d.programs), make: (_, i) => programLesson(i.lines.split('\n')) }),
  /** The reader chooses the rules; they are tested. */
  choose: view<ChooseData>({ task: chooseTask }),
}
