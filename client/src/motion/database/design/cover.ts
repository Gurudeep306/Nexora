/* A minimal cover step by step, and two lists of dependencies that prove each other. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { coverSteps } from '../rules/exchange.ts'
import { closure, fds, show, showFd, type Fd } from '../rules/fd.ts'
import { cases, chosen, list, many, setOf, tablePanel } from './words.ts'

function coverRun(fs: Fd[]) {
  const { split, steps, cover, stay } = coverSteps(fs)
  const n = db('A minimal cover')
  const shown = split.map((f) => ({ ...f }))
  const gone: number[] = []
  const at = (now: number, test: string, tone: Tone = 'now'): AnyPanel[] => [tablePanel('t', ['dependency', 'test'], shown.map((f, i) => ({ id: `d${i}`, cells: [showFd(f), i === now ? test : gone.includes(i) ? 'follows from the others' : ''], tone: i === now ? tone : gone.includes(i) ? ('gone' as const) : undefined })))]
  if (split.length > 10) throw new Error('At most 10 dependencies with one attribute on the right fit here.')
  const wide = fs.some((f) => f.right.length > 1 || f.right.some((a) => f.left.includes(a)))
  n.step('1. One attribute on the right', wide ? `${fs.filter((f) => f.right.length > 1).map(showFd).join(', ') || 'Every line'} is written as single arrows. What stands on both sides is left out.` : 'Each right side is a single attribute already.', at(-1, ''), { result: many(split.length, 'dependency', 'dependencies') })
  const left = steps.filter((s) => s.kind === 'left')
  const longer = split.some((f) => f.left.length > 1)
  if (!longer) n.step('2. Shorter left sides', 'Every left side is a single attribute. There is nothing to leave out.', at(-1, ''))
  else if (!left.length) n.step('2. Shorter left sides', `Leave one attribute out of ${list([...new Set(split.filter((f) => f.left.length > 1).map((f) => show(f.left)))])} and take the closure of the rest. It never reaches the right side, so all of them stay.`, at(-1, ''))
  for (const s of left) {
    const was = showFd(shown[s.at])
    shown[s.at] = { left: s.left, right: [s.right] }
    n.step(`2. ${was}: is ${s.drop} needed?`, `${setOf(s.left)}⁺ = ${setOf(s.reach.toSorted())} holds ${s.right} without ${s.drop}. So ${s.drop} is spare, and the shorter arrow says more.`, at(s.at, `${setOf(s.left)}⁺ has ${s.right}`), { result: `${showFd(shown[s.at])}` })
  }
  const whole = steps.filter((s) => s.kind === 'whole')
  if (!whole.length) n.step('3. Whole dependencies', 'Cover one after another and ask the rest. None of them follows from the others, so all stay.', at(-1, ''))
  for (const s of whole) {
    const f = shown[s.at]
    n.step(`3. Cover ${showFd(f)}`, `The others alone give ${setOf(f.left)}⁺ = ${setOf(s.reach.toSorted())}. ${list(f.right)} is there, so this line says nothing new.`, at(s.at, `the others give ${show(f.right)}`))
    gone.push(s.at)
  }
  n.step(`${many(cover.length, 'dependency', 'dependencies')} stay`, 'Each is needed, each left side is as short as it can be, and together they say what the first list said.', [tablePanel('t', ['dependency', 'test'], shown.map((f, i) => ({ id: `d${i}`, cells: [showFd(f), stay.includes(i) ? 'stays' : 'gone'], tone: stay.includes(i) ? ('done' as const) : ('gone' as const) })))], { result: cover.map(showFd).join(', ') })
  return n.done()
}

export const views: Views = {
  cover: view<{ lists: { name: string; fds: string }[] }>({
    controls: (d) => cases('list', 'List', d.lists),
    make: (d, input) => coverRun(fds(chosen(d.lists, input.list).fds)),
  }),
  coverLab: view<{ tries: { name: string; fds: string }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'fds', label: 'Dependencies', tries: d.tries.map((t) => ({ name: t.name, lines: t.fds.split(';').map((s) => s.trim()) })), max: 160 }],
    make: (_, input) => {
      const fs = fds(input.fds)
      if (!fs.length) throw new Error('Write at least one dependency, for example AB -> C.')
      if (fs.length > 6) throw new Error('At most 6 dependencies fit here.')
      return coverRun(fs)
    },
  }),
  /** F proves every line of G, and G every line of F. */
  equal: view<{ pairs: { name: string; f: string; g: string }[] }>({
    controls: (d) => cases('pair', 'Lists', d.pairs),
    make: (d, input) => {
      const p = chosen(d.pairs, input.pair)
      const lists = { F: fds(p.f), G: fds(p.g) }
      const n = db('Do F and G say the same?')
      const done: Record<string, string> = {}
      const at = (now = ''): AnyPanel[] => (['F', 'G'] as const).map((k, i) => tablePanel(k, [`${k} says`, `does ${k === 'F' ? 'G' : 'F'} give it?`], lists[k].map((f, j) => ({ id: `${k}${j}`, cells: [showFd(f), done[`${k}${j}`] ?? ''], tone: now === `${k}${j}` ? ('now' as const) : done[`${k}${j}`]?.startsWith('no') ? ('bad' as const) : done[`${k}${j}`] ? ('done' as const) : undefined })), { beside: i === 1 }))
      n.step('Two lists', 'They look different. They are equal when each one can prove every line of the other.', at())
      const ok = { F: true, G: true }
      for (const [k, by] of [['F', 'G'], ['G', 'F']] as const) lists[k].forEach((f, j) => {
        const plus = closure(f.left, lists[by]).set.toSorted()
        const yes = f.right.every((a) => plus.includes(a))
        ok[k] &&= yes
        done[`${k}${j}`] = yes ? 'yes' : 'no'
        n.step(`${showFd(f)} with the arrows of ${by}`, `In ${by}, ${setOf(f.left)}⁺ = ${setOf(plus)}. ${show(f.right)} is ${yes ? '' : 'not '}inside.`, at(`${k}${j}`))
      })
      n.step(ok.F && ok.G ? 'They say the same' : 'They do not say the same', ok.F && ok.G ? 'Each list gives all of the other, so both have the same closure and the same keys.' : ok.F ? 'G gives all of F, but not the other way round. G says more.' : ok.G ? 'F gives all of G, but not the other way round. F says more.' : 'Each list says something that the other does not.', at(), { result: ok.F && ok.G ? 'F and G are equivalent' : 'not equivalent' })
      return n.done()
    },
  }),
}
