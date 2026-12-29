/*
  Nexora Motion, compiler: the check the notes build runs on every
  content/gate-notes/<subject>/machines/<name>.json with "kind": "compiler".
  It runs the figure on everything it offers and refuses a picture that does not
  fit a phone, a step without a reason, or a task whose own answer is wrong.
*/
import { wiresOf, routeWires, tagRect, tagSpots } from '../choreo.ts'
import { layoutRun, measureFrames, textWidth, union } from '../layout.ts'
import type { Lesson } from '../model.ts'
import { layoutRecords } from './records/layout.ts'
import { isRecords } from './records/picture.ts'
import { firstInput, offered, type CompilerSpec, type View, type Views } from './view.ts'
import { views as pipeline } from './views/pipeline.ts'
import { views as lexer } from './views/lexer.ts'
import { views as repair } from './views/repair.ts'
import { views as ll } from './views/ll.ts'
import { views as lr0 } from './views/lr0.ts'
import { views as lr } from './views/lr.ts'
import { views as attributes } from './views/attributes.ts'
import { views as code } from './views/code.ts'
import { views as runtime } from './views/runtime.ts'
import { views as scope } from './views/scope.ts'
import { views as blocks } from './views/blocks.ts'
import { views as flow } from './views/flow.ts'
import { views as registers } from './views/registers.ts'
import { views as revision } from './views/revision.ts'

/** One file per chapter; CompilerFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { pipeline, lexer, repair, ll, lr0, lr, attributes, code, runtime, scope, blocks, flow, registers, revision }
export const viewOf = (name: string): View | undefined => {
  const [file, v] = String(name).split('/')
  return Object.hasOwn(MODULES, file) && Object.hasOwn(MODULES[file], v ?? '') ? MODULES[file][v] : undefined
}

/** The narrowest stage: a figure inside a folded example on a 360 px phone. */
export const PHONE = 238
/** How much wider than the stage a picture may be: it is then scaled down, and 12 px text must stay at 11. */
const SCALE = 1.09
export const STEPS = 40

/** The width a run needs at a stage width, counted the way MotionStage does. */
export function widthOf(l: Lesson, width: number): number {
  const lays = layoutRun(l.frames, measureFrames(l.frames), width - 4, { foresight: true })
  return union(
    l.frames.flatMap((f, i) => [
      lays[i].bounds,
      ...routeWires(f, wiresOf(f), lays[i].blocks, lays[i].clear).map((w) => {
        const [xs, ys] = [w.path.pts.map((p) => p[0]), w.path.pts.map((p) => p[1])]
        return { x: Math.min(...xs) - 4, y: Math.min(...ys) - 4, w: Math.max(...xs) - Math.min(...xs) + 8, h: Math.max(...ys) - Math.min(...ys) + 8 }
      }),
      ...[...tagSpots(f, lays[i].blocks).values()].map(tagRect),
    ]),
  ).w
}

/** Texts the stage would cut to "e…": too long for their box even at 11 px. The array option `fitted` gives each word its own width. */
export function cutTexts(l: Lesson, width: number): string[] {
  const lays = layoutRun(l.frames, measureFrames(l.frames), width - 4, { foresight: true })
  const out = new Set<string>()
  l.frames.forEach((f, i) => {
    // Program text (`tape`, `listing`) has no boxes to be cut by.
    const text = new Set(f.structures.filter((s) => s.tape || s.listing).map((s) => s.id))
    for (const p of Object.values(lays[i].blocks)) {
      const b = f.blocks[p.id]
      if (!b || text.has(b.of) || p.wrap || b.fields.length !== 1 || !['cell', 'circle'].includes(b.shape)) continue
      const value = String(b.fields[0].value ?? '')
      if (textWidth(value, 11) > p.w - 11) out.add(value)
    }
  })
  return [...out]
}

/** `measure: false` for a lesson with a drawing of its own (../network/spec.ts), which checks its size itself. */
export function lessonProblems(l: Lesson, measure = true): string[] {
  const out: string[] = []
  if (l.frames.length > STEPS) out.push(`${l.frames.length} steps; at most ${STEPS}`)
  for (const { note } of l.frames) {
    if (!note.title || note.title.length > 60) out.push(`the step title “${note.title}” must have 1 to 60 characters`)
    if (!note.text) out.push(`the step “${note.title}” gives no reason`)
    else if (note.text.length > 260) out.push(`the step “${note.title}”: ${note.text.length} characters; at most 260`)
  }
  if (measure) for (const w of [PHONE, 640]) {
    const need = isRecords(l) ? layoutRecords(l.pictures, w).need : Math.round(widthOf(l, w))
    if (need > w * SCALE) out.push(`the picture is ${need} px wide on a ${w} px stage; at most ${Math.round(w * SCALE)}`)
    if (!isRecords(l)) for (const t of cutTexts(l, w)) out.push(`“${t}” is cut short on a ${w} px stage`)
  }
  return out
}

export function compilerProblems(v: unknown): string[] {
  const s = v as CompilerSpec
  const out: string[] = []
  for (const k of Object.keys(s)) if (!['kind', 'view', 'title', 'hint', 'rest', 'data'].includes(k)) out.push(`unknown field "${k}"; what a view needs goes in "data"`)
  if (typeof s.title !== 'string' || !s.title || s.title.length > 80) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && (typeof s.hint !== 'string' || s.hint.length > 160)) out.push('hint must be at most 160 characters')
  if (s.rest !== undefined && s.rest !== 'last') out.push('rest is "last", or left out')
  const view = viewOf(s.view)
  if (!view) return [...out, `view "${s.view}" does not exist; there are ${Object.entries(MODULES).flatMap(([f, x]) => Object.keys(x).map((n) => `${f}/${n}`)).join(', ')}`]
  return [...out, ...viewProblems(view, s.data ?? {}, lessonProblems)].slice(0, 12)
}

/** What is wrong with a view run on one file's data: the task, and every input it offers. */
export function viewProblems(view: View, data: Record<string, unknown>, check: (l: Lesson) => string[]): string[] {
  const out: string[] = []
  try {
    const bad = view.problems?.(data) ?? []
    if (bad.length) return bad
    if (view.task) {
      const t = view.task(data)
      const r = t.check(t.answer)
      if (!r.ok) out.push('the task refuses its own answer')
      for (const g of t.gaps) if (g.options && !g.options.includes(t.answer[g.key])) out.push(`the answer to “${g.label}” is not among its options`)
      // Every wrong option of one gap is refused, or the gap has two right answers.
      for (const g of t.gaps)
        for (const o of g.options ?? []) {
          const x = o === t.answer[g.key] ? null : t.check({ ...t.answer, [g.key]: o })
          if (x?.ok) out.push(`“${g.label}”: ${o} is accepted too`)
          if (x?.show) out.push(...check(x.show))
        }
    }
    const controls = view.controls?.(data) ?? []
    const goals = view.goals?.(data) ?? []
    if (goals.length > 4) out.push(`${goals.length} goals; at most 4`)
    for (const g of goals) {
      if (g.met(firstInput(controls))) out.push(`the goal “${g.ask}” is reached before the reader has done anything`)
      if (!g.met(g.solution)) out.push(`the goal “${g.ask}” is not reached by its own solution`)
    }
    if (view.make) for (const i of [...offered(controls), ...goals.map((g) => g.solution)]) out.push(...check(view.make(data, i)).map((p) => `${JSON.stringify(i)}: ${p}`))
  } catch (e) {
    out.push((e as Error).message)
  }
  return [...new Set(out)].slice(0, 12)
}
