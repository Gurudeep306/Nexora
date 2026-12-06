import { validateVizSpec, type VizElement, type VizSpec, type VizLayout, type VizPoint } from '../schema.ts'
import { buildFrames, type VizFrame } from '../frames.ts'

export interface Cue {
  kind: 'compare' | 'transfer' | 'insert' | 'reorder' | 'settle'
  edge?: string
  token?: string
}
export interface SolidLesson {
  spec: VizSpec
  cues: Cue[]
}
const supported = new Set(['box', 'node', 'circle', 'text', 'arrow', 'line'])

export function solidLesson(spec: VizSpec, cues: Cue[]): SolidLesson {
  const errors = validateVizSpec(spec)
  if (errors.length) throw new Error(errors.join('\n'))
  for (const el of buildFrames(spec).flatMap(frame => frame.elements)) {
    if (!supported.has(el.type)) errors.push(`Solid renderer does not yet support ${el.type}. Use VizPlayer for this scene.`)
    if (el.type === 'arrow' && el.curve) errors.push('Solid connectors use routed ports, not curve overrides.')
    if (el.type === 'arrow') for (const end of [el.from, el.to]) {
      if (typeof end === 'string' && !spec.elements.some(item => item.id === end && ['box', 'node', 'circle', 'text'].includes(item.type))) errors.push(`Connector ${el.id} must attach to a card, node or text.`)
    }
  }
  if (cues.length !== spec.steps.length) errors.push('Provide exactly one cue per step.')
  cues.forEach((cue, i) => {
    if (!cue || typeof cue !== 'object' || Object.keys(cue).some(key => !['kind', 'edge', 'token'].includes(key))) { errors.push(`Invalid cue ${i}`); return }
    if (!['compare', 'transfer', 'insert', 'reorder', 'settle'].includes(cue.kind)) errors.push(`Invalid cue ${i}`)
    if ((cue.kind === 'transfer' && !cue.edge) || (cue.edge !== undefined && !spec.elements.some(el => el.id === cue.edge && el.type === 'arrow'))) errors.push(`${cue.kind} ${i} needs an arrow ID.`)
    if (cue.token !== undefined && (typeof cue.token !== 'string' || cue.token.length > 8)) errors.push(`Token ${i} must be at most 8 characters.`)
  })
  if (errors.length) throw new Error(errors.join('\n'))
  return structuredClone({ spec, cues })
}

export function parseSolidLesson(source: string): SolidLesson {
  const value = JSON.parse(source)
  if (!value || !Array.isArray(value.cues)) throw new Error('Expected { spec, cues }.')
  return solidLesson(value.spec, value.cues)
}

export function solidChapter(title: string, lessons: SolidLesson[]) {
  return { title, lessons: lessons.map(lesson => solidLesson(lesson.spec, lesson.cues)) }
}

export function lessonFrames(lesson: SolidLesson, layout: VizLayout = 'wide') {
  return buildFrames(lesson.spec, layout)
}

/** Pure sampling makes reverse seek identical to forward playback at the same time. */
export function sampleSolid(from: VizFrame, to: VizFrame, progress: number, cue: Cue): VizFrame {
  if (progress <= 0) return from
  if (progress >= 1) return to
  const previous = new Map(from.elements.map(el => [el.id, el]))
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const movement = smooth(Math.min(1, Math.max(0, (progress - 0.15) / 0.7)))
  const commit = ['transfer', 'insert'].includes(cue.kind) ? 0.88 : 0.2
  return { ...to, elements: to.elements.map(next => {
    const old = previous.get(next.id)!
    const out = { ...(progress < commit ? old : next) } as unknown as Record<string, unknown>
    const a = old as unknown as Record<string, unknown>, b = next as unknown as Record<string, unknown>
    for (const key of ['x', 'y', 'cx', 'cy', 'w', 'h', 'r']) {
      if (typeof a[key] === 'number' && typeof b[key] === 'number') out[key] = a[key] + (b[key] - a[key]) * movement
    }
    const oldOpacity = old.hidden ? 0 : old.opacity ?? 1
    const newOpacity = next.hidden ? 0 : next.opacity ?? 1
    const fade = newOpacity > oldOpacity ? smooth(Math.max(0, (progress - 0.55) / 0.45)) : smooth(Math.min(1, progress / 0.35))
    out.hidden = false
    out.opacity = oldOpacity + (newOpacity - oldOpacity) * fade
    if (cue.kind === 'insert' && cue.edge) {
      const edge = to.elements.find(el => el.id === cue.edge)
      if (edge?.type === 'arrow' && edge.to === next.id && old.hidden && !next.hidden && typeof out.r === 'number') {
        const growth = smooth(Math.min(1, Math.max(0, (progress - 0.62) / 0.32)))
        out.r *= growth
        out.opacity = growth
      }
    }
    return out as unknown as VizElement
  }) }
}

function bounds(el: VizElement) {
  if (el.type === 'box') return { x: el.x, y: el.y, w: el.w, h: el.h }
  if (el.type === 'node' || el.type === 'circle') return { x: el.cx - el.r, y: el.cy - el.r, w: el.r * 2, h: el.r * 2 }
  if (el.type === 'text') return { x: el.x, y: el.y, w: 0, h: 0 }
  throw new Error(`Cannot attach a solid connector to ${el.type}.`)
}

export function connector(from: VizPoint | string, to: VizPoint | string, elements: VizElement[]) {
  const get = (end: VizPoint | string) => {
    if (Array.isArray(end)) return { x: end[0], y: end[1], w: 0, h: 0 }
    const el = elements.find(item => item.id === end)
    if (!el) throw new Error(`Missing connector endpoint ${end}`)
    return bounds(el)
  }
  const a = get(from), b = get(to)
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2
  const treeEdge = typeof from === 'string' && typeof to === 'string' && [from, to].every(id => ['node', 'circle'].includes(elements.find(el => el.id === id)?.type ?? ''))
  if (treeEdge) {
    const dx = bx - ax, dy = by - ay, distance = Math.hypot(dx, dy) || 1
    const start: VizPoint = [ax + dx / distance * a.w / 2, ay + dy / distance * a.h / 2]
    const end: VizPoint = [bx - dx / distance * b.w / 2, by - dy / distance * b.h / 2]
    return { points: [start, end], d: `M${start.join(' ')} L${end.join(' ')}` }
  }
  const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay)
  const sign = (horizontal ? bx >= ax : by >= ay) ? 1 : -1
  const start: VizPoint = horizontal ? [ax + sign * a.w / 2, ay] : [ax, ay + sign * a.h / 2]
  const end: VizPoint = horizontal ? [bx - sign * b.w / 2, by] : [bx, by - sign * b.h / 2]
  const points: VizPoint[] = horizontal
    ? [start, [(start[0] + end[0]) / 2, start[1]], [(start[0] + end[0]) / 2, end[1]], end]
    : [start, [start[0], (start[1] + end[1]) / 2], [end[0], (start[1] + end[1]) / 2], end]
  return { points, d: points.map((p, i) => `${i ? 'L' : 'M'}${p.join(' ')}`).join(' ') }
}

export function centerRoute(from: string, to: string, elements: VizElement[]): VizPoint[] {
  return [from, to].map(id => {
    const el = elements.find(item => item.id === id)
    if (!el || (el.type !== 'node' && el.type !== 'circle')) throw new Error('Center routes need two nodes.')
    return [el.cx, el.cy]
  })
}

export function pointOnRoute(points: VizPoint[], progress: number): VizPoint {
  const lengths = points.slice(1).map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1]))
  let distance = lengths.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, progress))
  for (let i = 0; i < lengths.length; i++) {
    if (lengths[i] > 0 && distance <= lengths[i]) {
      const t = distance / lengths[i]
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]
    }
    distance -= lengths[i]
  }
  return points[points.length - 1]
}
