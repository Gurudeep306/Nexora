/* Rules about dependencies: attacked with two rows, or proved with Armstrong's axioms. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone, type Value } from '../picture.ts'
import { against, prove, reach, reaches, said, type Axiom, type Line } from '../rules/armstrong.ts'
import { closure, fd, fds, show, showFd, type Fd } from '../rules/fd.ts'
import { cases, chosen, isAre, list, many, relation, setOf, tablePanel } from './words.ts'

interface Rule { name: string; given: string; goal: string }
type Law = Exclude<Axiom, 'given'>
const AXIOMS: Law[] = ['reflexivity', 'augmentation', 'transitivity']
const letters = (fs: Fd[], goal: Fd) => [...new Set([...fs, goal].flatMap((f) => [...f.left, ...f.right]))].sort()
const proofTable = (ls: Line[], now = -1) => tablePanel('p', ['', 'dependency', 'because'], ls.map((l, i) => ({ id: `l${i}`, cells: [String(i + 1), showFd(l.fd), said(l)], tone: i === now ? ('now' as const) : now >= 0 && ls[now].of.includes(i) ? ('seen' as const) : undefined })))
const WHY: Record<Axiom, (l: Line, all: Line[]) => string> = {
  given: () => 'It stands in the list, so we may write it down.',
  reflexivity: (l) => `${show(l.fd.right)} is a part of ${show(l.fd.left)}. A set always gives its own parts.`,
  augmentation: (l, all) => `Write ${show(l.add!)} on both sides of ${showFd(all[l.of[0]].fd)}. ${l.add!.some((a) => all[l.of[0]].fd.left.includes(a)) ? 'A letter that is there already is not written twice.' : 'What is the same on both sides can do no harm.'}`,
  transitivity: (l, all) => `Line ${l.of[0] + 1} ends with ${setOf(all[l.of[0]].fd.right)}, and line ${l.of[1] + 1} starts with it. Leave out the middle.`,
}

export const views: Views = {
  /** Can two rows break this rule? */
  rule: view<{ rules: Rule[] }>({
    controls: (d) => cases('rule', 'Rule', d.rules),
    make: (d, input) => {
      const r = chosen(d.rules, input.rule)
      const [fs, goal] = [fds(r.given), fd(r.goal)]
      const all = letters(fs, goal)
      const n = db(`Is it true: ${fs.map(showFd).join(' and ')}, so ${showFd(goal)}?`)
      const x = show(goal.left)
      const judge = (same: string[], known: boolean) => fs.map((f) => (!known ? '' : f.left.every((a) => same.includes(a)) ? 'kept' : 'asks nothing'))
      const at = (same: string[], o: { differ?: string[]; now?: string[]; known?: boolean; line?: number }): AnyPanel[] => [
        { id: 't', kind: 'relations', tables: [relation('t', { cols: all, rows: [all.map(() => 0), all.map((a) => (same.includes(a) ? 0 : o.differ?.includes(a) ? 1 : '?'))] }, { cell: (_, c): Tone | undefined => (o.now?.includes(c) ? 'now' : o.differ && goal.right.includes(c) && !same.includes(c) ? 'bad' : same.includes(c) ? 'seen' : undefined) })] },
        tablePanel('g', ['given', 'these rows'], fs.map((f, i) => ({ id: `g${i}`, cells: [showFd(f), judge(same, !!o.known || o.line === i)[i]], tone: o.line === i ? ('now' as const) : undefined })), { beside: true }),
      ]
      const no = against(goal, fs, all)
      n.step(`Try to break ${showFd(goal)}`, `To break it we need two rows that agree in ${x} and differ in ${show(goal.right)}. What is given must stay true.`, at(goal.left, { now: goal.left }))
      if (no) {
        const more = no.filter((a) => !goal.left.includes(a))
        const differ = all.filter((a) => !no.includes(a))
        n.step(`Let them differ in ${list(differ)}`, `${more.length ? `${list(more)} ${isAre(more)} given by the rest, so there they agree. ` : ''}Now ${showFd(goal)} is broken. Do the given ones survive?`, at(no, { differ }))
        fs.forEach((f, i) => n.step(`${showFd(f)} is kept`, f.left.every((a) => no.includes(a)) ? `The rows agree in ${show(f.left)}, and in ${show(f.right)} too.` : `The rows differ in ${list(f.left.filter((a) => !no.includes(a)))}, so they do not agree in ${show(f.left)}. It asks for nothing here.`, at(no, { differ, line: i })))
        n.step('The rule is false', `These two rows keep everything that was given and break ${showFd(goal)}. One such table is a complete answer.`, at(no, { differ, known: true }), { result: 'not a rule' })
        return n.done()
      }
      const { moves } = closure(goal.left, fs)
      let same = goal.left
      for (const m of moves) {
        if (goal.right.every((a) => same.includes(a))) break
        same = m.set
        n.step(`${showFd(fs[m.fd])} forces ${list(m.gives)}`, `The rows agree in ${show(fs[m.fd].left)}, so they must agree in ${list(m.gives)} as well.`, at(same, { now: m.gives, line: m.fd }))
      }
      n.step('It cannot be broken', `${list(goal.right)} ${isAre(goal.right)} forced to be equal. No table can break ${showFd(goal)}, so the rule is true.`, at(same, {}), { result: 'a true rule' })
      const lines = prove(goal, fs)!
      lines.forEach((l, i) => n.step(`${i + 1}. ${showFd(l.fd)}`, WHY[l.by](l, lines), [proofTable(lines.slice(0, i + 1), i)], i === lines.length - 1 ? { result: 'proved with the axioms' } : {}))
      return n.done()
    },
  }),
  /** A proof line by line; then one axiom is taken away. */
  proof: view<{ rules: Rule[]; without?: boolean }>({
    problems: (d) => (d.without ? d.rules.flatMap((r) => AXIOMS.filter((a) => {
      const [fs, goal] = [fds(r.given), fd(r.goal)]
      return prove(goal, fs)!.some((l) => l.by === a) && reaches(goal, fs, letters(fs, goal), AXIOMS.filter((x) => x !== a))
    }).map((a) => `${r.name}: the proof uses ${a}, but there is one without it`)) : []),
    controls: (d) => [...cases('rule', 'Prove', d.rules), ...(d.without ? [{ kind: 'choice' as const, key: 'out', label: 'Leave out', options: [['', 'nothing'], ...AXIOMS.map((a) => [a, a])] as [string, string][] }] : [])],
    make: (d, input) => {
      const r = chosen(d.rules, input.rule)
      const [fs, goal] = [fds(r.given), fd(r.goal)]
      const all = letters(fs, goal)
      const out = AXIOMS.find((a) => a === input.out)
      const n = db(`A proof of ${showFd(goal)}`)
      const lines = prove(goal, fs)!
      const start = tablePanel('p', ['', 'dependency', 'because'], fs.map((f, i) => ({ id: `s${i}`, cells: ['', showFd(f), 'given'] })))
      if (out && !reaches(goal, fs, all, AXIOMS.filter((a) => a !== out))) {
        const got = [...reach(fs, all, AXIOMS.filter((a) => a !== out))].map((s) => s.split('>')).filter(([l]) => l === [...goal.left].sort().join('')).map(([, right]) => right || '∅').sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
        const LOSS: Record<Law, [string, string]> = {
          reflexivity: ['No line can lose a letter', 'The other two only add letters or chain. A right side never becomes smaller.'],
          augmentation: ['No line can grow', 'The other two only name parts or chain. A right side never becomes larger than what was given.'],
          transitivity: ['Two lines can never meet', 'It is the only axiom that uses two lines. Without it each line grows from one given dependency alone.'],
        }
        n.step(`Without ${out}`, `Goal: ${showFd(goal)}. We may use only ${list(AXIOMS.filter((a) => a !== out))}.`, [start])
        n.step(...LOSS[out], [start])
        n.step(`All that ${show(goal.left)} can get`, `Every line with ${show(goal.left)} on the left that can still be written. ${show(goal.right)} is not among the right sides.`, [tablePanel('p', ['left', 'right sides'], [{ id: 'all', cells: [show(goal.left), got.join(', ')], tone: 'bad' }])], { result: `${out} is needed` })
        return n.done()
      }
      n.step(`Goal: ${showFd(goal)}`, `Given: ${fs.map(showFd).join(' and ')}. ${out ? `We may not use ${out}.` : 'Each line below gets its reason.'}`, [start])
      lines.forEach((l, i) => n.step(`${i + 1}. ${showFd(l.fd)}`, WHY[l.by](l, lines), [proofTable(lines.slice(0, i + 1), i)]))
      const used = AXIOMS.filter((a) => lines.some((l) => l.by === a))
      n.step('Proved', out ? `The proof never needed ${out}.` : `It used ${list(used)}${used.length < 3 ? `, and not ${list(AXIOMS.filter((a) => !used.includes(a)))}` : ''}.`, [proofTable(lines)], { result: out ? `${out} is not needed` : many(used.length, 'axiom') })
      return n.done()
    },
  }),
  /** The three axioms, each on two rows. */
  axioms: view<{ rules: Record<string, { cols: string[]; row: Value[] }> }>({
    problems: (d) => AXIOMS.filter((a) => d.rules[a]?.cols.length !== d.rules[a]?.row.length || !d.rules[a]).map((a) => `${a}: a value for each column, please`),
    controls: () => [{ kind: 'choice', key: 'ax', label: 'Axiom', options: AXIOMS.map((a): [string, string] => [a, a]) }],
    make: (d, input) => {
      const ax = AXIOMS.find((a) => a === input.ax) ?? 'reflexivity'
      const n = db(ax)
      const { cols, row } = d.rules[ax]
      const [x, y, z] = cols
      const at = (same: string[], now: string[]): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [relation('t', { cols, rows: [row, cols.map((c, i) => (same.includes(c) ? row[i] : '?'))] }, { cell: (_i, c) => (now.includes(c) ? 'now' : same.includes(c) ? 'seen' : undefined) })] }]
      if (ax === 'reflexivity') {
        n.step(`Two rows agree in ${x} and ${y}`, 'Both values together are X.', at(cols, cols))
        n.step(`So they agree in ${y}`, `That is not news, it is one half of what we said. ${x}, ${y} → ${y} holds in every table.`, at(cols, [y]), { result: 'a set gives its parts' })
      } else if (ax === 'augmentation') {
        n.step(`Given: ${x} → ${y}`, `Take two rows that agree in ${x} and also in ${z}.`, at([x, z], [x, z]))
        n.step(`They agree in ${y} too`, `${x} → ${y} forces it. The extra ${z} does not disturb.`, at(cols, [y]))
        n.step(`So ${x}, ${z} → ${y}, ${z}`, `The ${z} was equal before and is equal after: it may be written on both sides.`, at(cols, [y, z]), { result: 'the same on both sides' })
      } else {
        n.step(`Given: ${x} → ${y} and ${y} → ${z}`, `Take two rows that agree in ${x}.`, at([x], [x]))
        n.step(`${x} → ${y} forces ${y}`, `Now the rows agree in ${y}.`, at([x, y], [y]))
        n.step(`${y} → ${z} forces ${z}`, `From ${x} we have come to ${z}: ${x} → ${z}.`, at(cols, [z]), { result: 'the middle can go' })
      }
      return n.done()
    },
  }),
  /** Put the reasons into a proof. */
  reasons: view<{ given: string; goal: string }>({
    task: (d) => {
      const lines = prove(fd(d.goal), fds(d.given))!
      const mine = lines.map((l, i) => ({ l, i })).filter(({ l }) => l.by !== 'given')
      return {
        ask: `Which axiom gives each line? Goal: ${showFd(fd(d.goal))}`, lines: lines.map((l, i) => `${i + 1}. ${showFd(l.fd)}${l.by === 'given' ? '   (given)' : ''}`),
        clue: 'Two lines meet: transitivity. The same letters on both sides: augmentation.',
        gaps: mine.map(({ i }) => ({ key: `l${i}`, label: `Line ${i + 1}`, options: AXIOMS })),
        answer: Object.fromEntries(mine.map(({ l, i }) => [`l${i}`, l.by])),
        check: (g) => {
          const wrong = mine.find(({ l, i }) => g[`l${i}`] !== l.by)
          return wrong ? { ok: false, say: `Look at line ${wrong.i + 1} again. Which lines above does it come from?`, show: views.proof.make!({ rules: [{ name: '', given: d.given, goal: d.goal }] }, {}) } : { ok: true, say: 'Yes, every line has its reason.' }
        },
      }
    },
  }),
}
