/*
  Nexora Motion, network: the check the notes build runs on every figure file
  with "kind": "network". It runs the figure on everything it offers and
  refuses what is below the bar (docs/gate/cn/BENCHMARK.md §2).
*/
import { lessonProblems, viewProblems } from '../compiler/spec.ts'
import type { View, Views } from '../compiler/view.ts'
import type { Lesson } from '../model.ts'
import { layoutNet, panelProblems } from './panels/index.ts'
import { isNet } from './picture.ts'
import { isScene, type NetworkFigure, type NetworkSpec } from './view.ts'
import { views as example } from './views/example.ts'
import { views as story } from './views/story.ts'
import { views as layers } from './views/layers.ts'
import { views as framing } from './views/framing.ts'
import { views as window } from './views/window.ts'
import { views as access } from './views/access.ts'
import { views as ethernet } from './views/ethernet.ts'
import { views as addressing } from './views/addressing.ts'
import { views as packets } from './views/packets.ts'
import { views as routing } from './views/routing.ts'
import { views as tcp } from './views/tcp.ts'
import { views as congestion } from './views/congestion.ts'
import { views as apps } from './views/apps.ts'
import { views as security } from './views/security.ts'
import { views as journey } from './views/journey.ts'
import { views as physical } from './views/physical.ts'
import { views as course } from './views/course.ts'
import { views as revision } from './views/revision.ts'

/** One file per chapter; NetworkFigure.tsx loads only the one a figure needs. */
export const MODULES: Record<string, Views> = { example, story, layers, framing, window, access, ethernet, addressing, packets, routing, tcp, congestion, apps, security, journey, revision, physical, course }
export const viewOf = (name: string): View | undefined => viewIn(MODULES, name)
export function viewIn(modules: Record<string, Views>, name: string): View | undefined {
  const [file, v] = String(name).split('/')
  return Object.hasOwn(modules, file) && Object.hasOwn(modules[file], v ?? '') ? modules[file][v] : undefined
}

/** The narrowest stage: inside a folded example on a 360 px phone, and in the lesson itself. */
export const PHONE = 238
export const PHONE_WIDE = 328
export const STEPS = 14
/** A picture may be this much wider than the stage: it is then scaled down. */
const SCALE = 1.09
export const ACT_NAME = 28

export function runProblems(l: Lesson, phone: number, most = STEPS): string[] {
  if (!isNet(l)) return lessonProblems(l)
  const out = [...lessonProblems(l, false), ...panelProblems(l.panels)]
  if (l.frames.length > most) out.push(`${l.frames.length} steps; at most ${most}. A longer story is a scene of several acts`)
  if (out.length) return out
  for (const w of [phone, 640]) {
    const lay = layoutNet(l.panels, w)
    if (lay.over > SCALE) out.push(`the picture is ${Math.round(lay.over * w)} px wide on a ${w} px stage`)
    for (const t of lay.cut) out.push(`“${t}” is cut short on a ${w} px stage; give the field a "short" name`)
  }
  return out
}

export const networkProblems = (v: unknown): string[] => figureFileProblems(v, MODULES)

/** The check of a figure file, for the views of one course; `most` steps in a run. */
export function figureFileProblems(v: unknown, modules: Record<string, Views>, most = STEPS): string[] {
  const s = v as NetworkSpec
  const out: string[] = []
  const known = isScene(s) ? ['kind', 'title', 'hint', 'acts'] : ['kind', 'view', 'title', 'hint', 'rest', 'wide', 'data']
  for (const k of Object.keys(s)) if (!known.includes(k)) out.push(`unknown field "${k}"${isScene(s) ? '' : '; what a view needs goes in "data"'}`)
  if (typeof s.title !== 'string' || !s.title || s.title.length > 80) out.push('title is required (at most 80 characters)')
  if (s.hint !== undefined && (typeof s.hint !== 'string' || s.hint.length > 160)) out.push('hint must be at most 160 characters')
  if (isScene(s)) {
    if (s.acts.length < 2 || s.acts.some((a) => typeof a !== 'string') || new Set(s.acts).size < s.acts.length) out.push('acts must name at least two different figures')
    return out
  }
  const f = s as NetworkFigure
  if (f.rest !== undefined && f.rest !== 'last') out.push('rest is "last", or left out')
  if (f.wide !== undefined && typeof f.wide !== 'boolean') out.push('wide is true, or left out')
  const view = viewIn(modules, f.view)
  if (!view) return [...out, `view "${f.view}" does not exist; there are ${Object.entries(modules).flatMap(([file, x]) => Object.keys(x).map((n) => `${file}/${n}`)).join(', ') || 'none yet'}`]
  return [...out, ...viewProblems(view, f.data ?? {}, (l) => runProblems(l, f.wide ? PHONE_WIDE : PHONE, most))].slice(0, 12)
}

/** Puts the figures of a big scene into it. `find` gives a figure of the same subject by its file name. */
export function withScenes(s: NetworkSpec, find: (name: string) => unknown): { spec: NetworkSpec; problems: string[] } {
  if (!isScene(s)) return { spec: s, problems: [] }
  const problems: string[] = []
  const scenes = s.acts.flatMap((name) => {
    const f = find(name) as NetworkFigure | undefined
    if (!f || f.kind !== s.kind || !f.view) problems.push(`act "${name}" is not a ${s.kind} figure of this subject`)
    else if (f.title.length > ACT_NAME) problems.push(`act "${name}": its title is a name in the bar of acts; at most ${ACT_NAME} characters`)
    else return [f]
    return []
  })
  return { spec: { ...s, scenes }, problems }
}
